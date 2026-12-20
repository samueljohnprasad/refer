// Every way to turn Happi on the Wardrobe stage (AC6/AC7/AC8), ported from .agents/wardrobe.html's spin/drag/
// snap/arrow-key logic onto one Reanimated SharedValue. `yaw` is unwrapped (it accumulates past 360°); every
// reader of it (HappiRig's depth turn, angle naming) is periodic, so that never shows.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, type GestureResponderEvent } from 'react-native';
import { runOnJS, useSharedValue, withDecay, withTiming, type SharedValue } from 'react-native-reanimated';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

const NAMES = ['Front', '¾ Front right', 'Profile right', '¾ Back right', 'Back', '¾ Back left', 'Profile left', '¾ Front left'];
const BUTTON_STEP = 45;
const KEY_STEP = 15;
const DRAG_SENSITIVITY = 0.65;
// wardrobe.html faceFor: a Back Item turns her to 115° unless she is within 30° of it; any other Item brings a
// back-turned Happi (more than 90° from front) to her 22° opening angle
const BACK_ANGLE = 115;
const BACK_WITHIN = 30;
const OPENING_ANGLE = 22;
const FRONT_WITHIN = 90;
const FACE_TURN_MS = 600; // story 8 criterion 7: "within 600 ms"

const norm = (deg: number): number => ((deg % 360) + 360) % 360;
export const angleName = (deg: number): string => NAMES[Math.round(norm(deg) / 45) % 8];
// shortest signed distance from `a` to `b`, in degrees
const shortestDelta = (a: number, b: number): number => (((b - a) % 360) + 540) % 360 - 180;
const apart = (a: number, b: number): number => Math.abs(shortestDelta(a, b));

export interface WardrobeTurn {
  yaw: SharedValue<number>;
  /** the visible caption under the stage; updates continuously, including mid-drag */
  angleLabel: string;
  turnBy: (delta: number, ms?: number) => void;
  turnTo: (deg: number, ms?: number) => void;
  /** turns her to show a Back Item, or back to her opening angle for any other Item (wardrobe.html faceFor) */
  faceForSlot: (slot: string) => void;
  touch: {
    onTouchStart: (e: GestureResponderEvent) => void;
    onTouchMove: (e: GestureResponderEvent) => void;
    onTouchEnd: () => void;
    onTouchCancel: () => void;
  };
  /** VoiceOver / Full Keyboard Access: 15° per increment/decrement action (AC6's "arrow-key" turn) */
  accessibilityActions: { name: 'increment' | 'decrement'; label: string }[];
  onAccessibilityAction: (event: { nativeEvent: { actionName: string } }) => void;
}

export function useWardrobeTurn(initialDeg = 22): WardrobeTurn {
  const reducedMotion = useReducedMotion();
  const yaw = useSharedValue(initialDeg);
  const [angleLabel, setAngleLabel] = useState(() => angleName(initialDeg));
  const labelRef = useRef(angleLabel);
  const drag = useRef<{ lastX: number; lastT: number; vPerMs: number; active: boolean }>({ lastX: 0, lastT: 0, vPerMs: 0, active: false });

  // the visible label tracks every frame (cheap: a string compare, not a layout); the live region below only
  // speaks on discrete actions (AC7), via AccessibilityInfo.announceForAccessibility
  const syncLabel = useCallback((deg: number) => {
    const name = angleName(deg);
    if (name !== labelRef.current) {
      labelRef.current = name;
      setAngleLabel(name);
    }
  }, []);

  const announce = useCallback((deg: number) => {
    AccessibilityInfo.announceForAccessibility(angleName(deg));
  }, []);

  const settleTo = useCallback((deg: number, ms: number) => {
    if (reducedMotion || ms <= 0) {
      yaw.value = deg;
      syncLabel(deg);
      announce(deg);
      return;
    }
    yaw.value = withTiming(deg, { duration: ms });
    // the live region speaks the arrival angle once the discrete turn completes, not every intermediate frame
    setTimeout(() => { syncLabel(deg); announce(deg); }, ms);
  }, [reducedMotion, yaw, syncLabel, announce]);

  const turnBy = useCallback((delta: number, ms = 380) => settleTo(yaw.value + delta, ms), [settleTo, yaw]);
  const turnTo = useCallback((deg: number, ms = 380) => settleTo(yaw.value + shortestDelta(yaw.value, deg), ms), [settleTo, yaw]);

  const faceForSlot = useCallback((slot: string) => {
    const [anchor, within, target] = slot === 'back' ? [BACK_ANGLE, BACK_WITHIN, BACK_ANGLE] : [0, FRONT_WITHIN, OPENING_ANGLE];
    if (apart(yaw.value, anchor) <= within) return;
    settleTo(yaw.value + shortestDelta(yaw.value, target), FACE_TURN_MS);
  }, [settleTo, yaw]);

  const onTouchStart = useCallback((e: GestureResponderEvent) => {
    drag.current = { lastX: e.nativeEvent.pageX, lastT: Date.now(), vPerMs: 0, active: true };
  }, []);

  const onTouchMove = useCallback((e: GestureResponderEvent) => {
    const d = drag.current;
    if (!d.active) return;
    const x = e.nativeEvent.pageX;
    const t = Date.now();
    const dt = Math.max(1, t - d.lastT);
    const dx = (x - d.lastX) * DRAG_SENSITIVITY;
    yaw.value += dx;
    syncLabel(yaw.value);
    drag.current = { lastX: x, lastT: t, vPerMs: dx / dt, active: true };
  }, [yaw, syncLabel]);

  // AC7: one announcement for the *completed* drag — once inertia settles, not at finger-lift
  const onSettled = useCallback((finished?: boolean) => {
    if (finished === false) return;
    syncLabel(yaw.value);
    announce(yaw.value);
  }, [yaw, syncLabel, announce]);

  const endDrag = useCallback(() => {
    const d = drag.current;
    if (!d.active) return;
    drag.current.active = false;
    if (reducedMotion || Math.abs(d.vPerMs) < 0.02) {
      onSettled();
      return;
    }
    yaw.value = withDecay({ velocity: d.vPerMs * 1000, deceleration: 0.997 }, (finished) => {
      runOnJS(onSettled)(finished);
    });
  }, [reducedMotion, yaw, onSettled]);

  const onAccessibilityAction = useCallback((event: { nativeEvent: { actionName: string } }) => {
    if (event.nativeEvent.actionName === 'increment') turnBy(KEY_STEP, 160);
    else if (event.nativeEvent.actionName === 'decrement') turnBy(-KEY_STEP, 160);
  }, [turnBy]);

  useEffect(() => () => { drag.current.active = false; }, []);

  return {
    yaw, angleLabel, turnBy, turnTo, faceForSlot,
    touch: { onTouchStart, onTouchMove, onTouchEnd: endDrag, onTouchCancel: endDrag },
    accessibilityActions: [{ name: 'increment', label: 'Turn right' }, { name: 'decrement', label: 'Turn left' }],
    onAccessibilityAction,
  };
}

export const SNAP_ANGLES = Array.from({ length: 8 }, (_, i) => i * BUTTON_STEP);
export { BUTTON_STEP };
