// The Following Micropet, ported from .agents/happi-360.html (MICROPETS and tick() section 9): a small companion that trails
// Happi's heading on her own clock, springs after her, hops in time with her stride and walks round behind or in front of
// her as she turns. The follow state is one hook (usePetFollow) so the pet can swap between drawing behind and in front of
// her without losing its place; the art is drawn by HappiFigure, which asks `front` which side of her to mount it on.
import React, { useContext, useEffect, useState } from "react";
import {
  runOnJS, useAnimatedProps, useAnimatedReaction, useFrameCallback, useSharedValue, type DerivedValue, type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";
import { wave } from "../motion/engine";
import { INK, SHADOW } from "./art";
import { STRIDE_MS } from "./depth/gait";
import { isGroundPet, type PetKind } from "./happiPets";
import { matrix } from "./pose";
import { AnimatedGroup, ShadowTint } from "./rig/shared";
import type { HappiMatrices } from "./useHappiGuideMotion";

type Pose = DerivedValue<HappiMatrices>;
type Drive = HappiMatrices["rig"]["drive"];

const FEET_Y = 244; // the pet stands where Happi's shadow does
const FRONT_Z = 0.22; // past this the pet is in front of her
const EASE = 0.085; // the spring's pull per 60 fps frame; Reduce Motion snaps

export interface PetFollow {
  kind: PetKind;
  /** her shared pet position, in rig units */
  x: SharedValue<number>;
  /** true while the pet is in front of her (she faces away from the viewer) */
  front: boolean;
}

/** one pet's follow spring, on the frame clock: the pet trails her heading, to the side when she faces the viewer or away */
export function usePetFollow(kind: PetKind | "", pose: Pose | undefined, yaw: SharedValue<number> | undefined): PetFollow | undefined {
  const x = useSharedValue(0);
  const z = useSharedValue(-1);
  const placed = useSharedValue(false);
  const [front, setFront] = useState(false);
  const active = !!kind && !!pose;
  const frame = useFrameCallback(({ timeSincePreviousFrame }) => {
    if (!pose) return;
    const d = pose.value.rig.drive;
    const rad = ((yaw?.value ?? 0) * Math.PI) / 180;
    const sYaw = Math.sin(rad), cYaw = Math.cos(rad);
    // behind her heading, or to one side when she faces the viewer or away, so the pet is always in view
    const trail = Math.abs(sYaw) > 0.25 ? -Math.sign(sYaw) : -1;
    const toX = 130 + d.shift - 54 * sYaw + trail * 52 * Math.abs(cYaw);
    const toZ = -cYaw; // < 0 behind her when she faces the viewer, > 0 in front when she faces away
    if (!placed.value) {
      x.value = toX; z.value = toZ; placed.value = true;
      return;
    }
    const k = d.on ? 1 - Math.pow(1 - EASE, (timeSincePreviousFrame ?? 16.7) / 16.7) : 1;
    x.value += (toX - x.value) * k;
    z.value += (toZ - z.value) * k;
  }, false);
  useEffect(() => {
    placed.value = false; // a new pet, or one that was off, starts beside her instead of sliding in from where it last was
    frame.setActive(active);
    return () => frame.setActive(false);
  }, [frame, active, kind, placed]);
  useAnimatedReaction(
    () => z.value > FRONT_Z,
    (now, before) => { if (now !== before) runOnJS(setFront)(now); },
    [],
  );
  return kind && pose ? { kind, x, front } : undefined;
}

/** the pet's hop, tilt and which way it faces, from the walk clock (tick()'s hopBob, petTilt and petFaceFlip) */
function motion(kind: PetKind, d: Drive, petX: number): { hop: number; tilt: number; flip: number } {
  "worklet";
  const theta = (2 * Math.PI * d.clock) / STRIDE_MS;
  const flip = 130 + d.shift - petX >= 0 ? 1 : -1;
  const hop = isGroundPet(kind)
    ? -(d.gait * 6.5 * Math.abs(Math.sin(2 * theta - 0.9)) + d.on * 1.4 * Math.abs(wave(d.clock, 1400, 0.4)))
    : d.on * 4.2 * wave(d.clock, 1850, 0.25) - d.gait * 2.5 * Math.sin(2 * theta - 0.6);
  return { hop, tilt: d.gait * 5 * Math.sin(2 * theta - 0.8) * flip, flip };
}

/* ───────────── art: each pet in its own coordinates, feet at (0, 0) ───────────── */
const stroke = (w: number) => ({ stroke: INK, strokeWidth: w }) as const;
const round = { strokeLinecap: "round", strokeLinejoin: "round" } as const;

const WingShapes = (): React.JSX.Element => (
  <>
    <Ellipse cx={-4} cy={-50} rx={5.5} ry={3.8} transform="rotate(-22 -4 -50)" fill="#E8F4FA" {...stroke(2)} />
    <Ellipse cx={4} cy={-50} rx={5.5} ry={3.8} transform="rotate(22 4 -50)" fill="#E8F4FA" {...stroke(2)} />
  </>
);

function BeeWings({ pose }: { pose: Pose }): React.JSX.Element {
  const flap = useAnimatedProps(() => {
    const d = pose.value.rig.drive;
    return { matrix: matrix(0, 0, 0, 0, -48, 1, d.on ? 0.55 + 0.45 * wave(d.clock, 110) : 1) };
  });
  return <AnimatedGroup animatedProps={flap}><WingShapes /></AnimatedGroup>;
}

const Eyes = ({ x, y, r }: { x: number; y: number; r: number }): React.JSX.Element => (
  <>
    <Circle cx={-x} cy={y} r={r} fill={INK} />
    <Circle cx={x} cy={y} r={r} fill={INK} />
  </>
);

// `pose` is absent in a still picture (PetThumb), where the bee's wings hold open
const ART: Record<PetKind, { shadow: { rx: number; ry: number; o: number }; body: (pose?: Pose) => React.ReactNode }> = {
  cloud: {
    shadow: { rx: 14, ry: 3, o: 0.65 },
    body: () => (
      <>
        <Path d="M-12 -32 a7 7 0 0 1 2 -13 a9 9 0 0 1 16 -2 a7 7 0 0 1 4 13 z" fill="#FFFFFF" {...stroke(2.4)} strokeLinejoin="round" />
        <Eyes x={4} y={-38} r={1.7} />
      </>
    ),
  },
  bee: {
    shadow: { rx: 10, ry: 2.5, o: 0.55 },
    body: (pose) => (
      <>
        {pose ? <BeeWings pose={pose} /> : <WingShapes />}
        <Ellipse cx={0} cy={-42} rx={10.5} ry={7.8} fill="#F6C453" {...stroke(2.4)} />
        <Path d="M-3 -49.2 V-34.8 M3 -49.2 V-34.8" {...stroke(2.6)} />
        <Circle cx={6.2} cy={-43.5} r={1.6} fill={INK} />
      </>
    ),
  },
  sprout: {
    shadow: { rx: 12, ry: 3, o: 0.8 },
    body: () => (
      <>
        <Path d="M0 -17 Q-1 -26 2 -30" fill="none" {...stroke(2.3)} {...round} />
        <Path d="M2 -27 C-7 -28 -8 -36 -1 -35 C3 -34 3 -29 2 -27 Z" fill="#95C17B" {...stroke(2)} />
        <Path d="M2 -27 C9 -30 11 -36 5 -36 C2 -36 1 -30 2 -27 Z" fill="#B5D89C" {...stroke(2)} />
        <Ellipse cx={0} cy={-9.5} rx={11.5} ry={9.5} fill="#DCE8D5" {...stroke(2.4)} />
        <Eyes x={3.8} y={-10} r={1.7} />
        <Path d="M-2 -7.2 Q0 -5.5 2 -7.2" fill="none" {...stroke(1.8)} {...round} />
      </>
    ),
  },
  star: {
    shadow: { rx: 10, ry: 2.4, o: 0.5 },
    body: () => (
      <>
        <Circle cx={0} cy={-38} r={15} fill="#FFE699" opacity={0.35} />
        <Path d="M0 -51 L3.8 -42.5 L13 -41.5 L6 -35.2 L7.8 -26 L0 -30.6 L-7.8 -26 L-6 -35.2 L-13 -41.5 L-3.8 -42.5 Z" fill="#FFE066" {...stroke(2.3)} strokeLinejoin="round" />
        <Eyes x={3} y={-38} r={1.5} />
      </>
    ),
  },
  shroom: {
    shadow: { rx: 11.5, ry: 2.8, o: 0.8 },
    body: () => (
      <>
        <Rect x={-6.5} y={-13} width={13} height={13} rx={5} fill="#FFF8EB" {...stroke(2.3)} />
        <Path d="M-14 -11 C-14 -25 14 -25 14 -11 Z" fill="#E06358" {...stroke(2.4)} strokeLinejoin="round" />
        <Circle cx={-5.5} cy={-17.5} r={2.4} fill="#FFF" />
        <Circle cx={5} cy={-16.5} r={2} fill="#FFF" />
        <Circle cx={0} cy={-20.5} r={1.8} fill="#FFF" />
        <Eyes x={2.8} y={-6.8} r={1.4} />
      </>
    ),
  },
};

/** one pet standing still, for the Wardrobe's picker */
export function PetThumb({ kind, size }: { kind: PetKind; size: number }): React.JSX.Element {
  return (
    <Svg width={size * 0.56} height={size} viewBox="-16 -54 32 58">
      <Ellipse cx={0} cy={0} rx={ART[kind].shadow.rx} ry={ART[kind].shadow.ry} fill={SHADOW} opacity={ART[kind].shadow.o} />
      <G>{ART[kind].body()}</G>
    </Svg>
  );
}

/** the pet itself, bound to her follow spring and her stride clock; HappiFigure mounts it behind or in front of her */
export function HappiPet({ pet, pose }: { pet: PetFollow; pose: Pose }): React.JSX.Element {
  const { kind, x } = pet;
  const art = ART[kind];
  const tint = useContext(ShadowTint);
  const place = useAnimatedProps(() => ({ matrix: [1, 0, 0, 1, x.value, FEET_Y] }));
  const body = useAnimatedProps(() => {
    const m = motion(kind, pose.value.rig.drive, x.value);
    const rad = (m.tilt * Math.PI) / 180;
    return { matrix: [Math.cos(rad) * m.flip, Math.sin(rad) * m.flip, -Math.sin(rad), Math.cos(rad), 0, m.hop] };
  });
  const shade = useAnimatedProps(() => ({ matrix: [1 + motion(kind, pose.value.rig.drive, x.value).hop * 0.012, 0, 0, 1, 0, 0] }));
  return (
    <AnimatedGroup animatedProps={place}>
      <AnimatedGroup animatedProps={shade}>
        <Ellipse cx={0} cy={0} rx={art.shadow.rx} ry={art.shadow.ry} fill={tint} opacity={art.shadow.o} />
      </AnimatedGroup>
      <AnimatedGroup animatedProps={body}><G>{art.body(pose)}</G></AnimatedGroup>
    </AnimatedGroup>
  );
}
