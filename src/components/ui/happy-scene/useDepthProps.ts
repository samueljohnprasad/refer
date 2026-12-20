// Depth mode: one yaw becomes the per-frame outputs of a turning Happi (story 8): every part's outline, placement
// and layer opacity, bound to the same rig through AnimatedPath / AnimatedGroup, one handle per slot.
import {
  useAnimatedProps, useDerivedValue, useFrameCallback, useSharedValue, type DerivedValue, type SharedValue,
} from "react-native-reanimated";
import { depthFrame } from "./depth/frame";
import { DEPTH_SLOTS, type DepthFrame, type DepthGear, type DepthSlot } from "./depth/types";
import type { HappiMatrices } from "./useHappiGuideMotion";

type AnyProps = Record<string, unknown>;
export type DepthProps = Record<DepthSlot, AnyProps>;
const NONE: AnyProps = {};

// the spin-whip spring (happi-360.html tick()): turning her flings her ears, crown tuft, tail and scarf, and they settle back
const WHIP_IMPULSE = 3.2, WHIP_STIFFNESS = 115, WHIP_DAMPING = 13.5, WHIP_LIMIT = 16;
const MAX_YAW_STEP = 18, MAX_STEP_SEC = 0.05;

/** one animated-props handle per slot; DEPTH_SLOTS is a constant, so the hook count never changes between renders */
function useSlots(frame: DerivedValue<DepthFrame | null>): DepthProps {
  const handles = DEPTH_SLOTS.map((slot) => [slot, useAnimatedProps<AnyProps>(() => frame.value?.[slot] ?? NONE)]);
  return Object.fromEntries(handles) as DepthProps;
}

/** a damped spring driven by the yaw's angular velocity: the turn's momentum, in degrees of whip, one frame at a time */
function useWhip(yaw: SharedValue<number> | undefined): SharedValue<number> {
  const pos = useSharedValue(0);
  const vel = useSharedValue(0);
  const last = useSharedValue<number | null>(null);
  useFrameCallback(({ timeSincePreviousFrame }) => {
    if (!yaw) return;
    const dYaw = last.value === null ? 0 : yaw.value - last.value;
    last.value = yaw.value;
    const step = Math.min(MAX_STEP_SEC, (timeSincePreviousFrame ?? 16) / 1000);
    // a spin is unwrapped (it grows past 360), so only the frame's own step counts, clamped
    const impulse = Math.max(-MAX_YAW_STEP, Math.min(MAX_YAW_STEP, dYaw)) * WHIP_IMPULSE;
    vel.value = vel.value + impulse + (-WHIP_STIFFNESS * pos.value - WHIP_DAMPING * vel.value) * step;
    pos.value = Math.max(-WHIP_LIMIT, Math.min(WHIP_LIMIT, pos.value + vel.value * step));
  }, !!yaw);
  return pos;
}

/**
 * undefined without a yaw, so a front-on rig (Home, hatch, onboarding) binds nothing and draws as it always did.
 * Without a yaw the derived value closes over no pose either, so it never wakes on the pose clock.
 */
export function useDepthProps(
  yaw: SharedValue<number> | undefined, pose: DerivedValue<HappiMatrices> | undefined, grow: number, { hat, glasses, outfit, back }: DepthGear,
): DepthProps | undefined {
  const front = useSharedValue(0);
  const angle = yaw ?? front;
  const live = yaw ? pose : undefined;
  const whip = useWhip(yaw);
  const frame = useDerivedValue<DepthFrame | null>(
    () => (live ? depthFrame(angle.value, live.value.rig.drive, grow, { hat, glasses, outfit, back }, whip.value) : null),
    [live, grow, hat, glasses, outfit, back],
  );
  const slots = useSlots(frame);
  return live ? slots : undefined;
}
