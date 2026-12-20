// ponytail: imperative Happi motion surface — production equivalent of .agents/happi.js's window.Happi API.
// One clock drives a mutable keys/shots table (shared values), evaluated every frame into rig + cloud
// matrices. setPose/nudge/look/nod/stretch mutate that table directly; no per-call withTiming/withSequence.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {
  useSharedValue, useFrameCallback, useDerivedValue, type DerivedValue,
} from 'react-native-reanimated';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { flow, type FlowKey } from '@/src/components/ui/motion/flow';
import {
  NEUTRAL, NO_EXTRAS, POSES, ActingPose, extrasOf, sceneOf,
  type PoseChannels, type PoseRow, type PoseKey, type PoseExtras, type HappiScene, type EyeStyle, type MouthStyle,
} from './happiPoses';
import {
  CHANNELS, keysFor, channelsToRig, channelsToCloud, type Channel, type Keys, type Shots,
  type RigMatrices, type CloudMatrices,
} from './happiMotionEngine';

export { ActingPose };

/** where `squash()` is lowest: a caller that swaps `grow` in one step does it here, hidden by the squash */
export const SQUASH_LOW_MS = 130;

/** v12 `Happi.express()` overrides, layered over whatever pose is playing: whole-eye and mouth looks plus the face modifiers */
export interface Expression {
  /** '' (or omitted) keeps the pose's own eyes */
  eyeStyle?: EyeStyle | '';
  /** 'w' is the plain smile; '' (or omitted) keeps the pose's own mouth */
  mouthStyle?: MouthStyle | 'w' | '';
  winkL?: boolean; skeptic?: boolean; fierce?: boolean; droop?: boolean; fluff?: boolean;
}

/** the pose's own channel value, which an expression adds to and `express({})` restores */
const baseOf = (row: PoseRow, c: Channel): number => (row as unknown as Record<string, number | undefined>)[c] ?? NEUTRAL[c];

/** the traits and discrete art of a pose with an expression laid over it */
function compose(row: PoseRow, x: Expression): { extras: PoseExtras; scene: HappiScene } {
  const extras = extrasOf(row), scene = sceneOf(row);
  const eyeStyle = x.eyeStyle || scene.eyeStyle;
  const mouthStyle = x.mouthStyle ? (x.mouthStyle === 'w' ? undefined : x.mouthStyle) : scene.mouthStyle;
  return {
    extras: { ...extras, eyeStyle: x.eyeStyle || extras.eyeStyle },
    scene: { ...scene, eyeStyle, mouthStyle, fluff: x.fluff || scene.fluff, brow: scene.brow || !!x.skeptic || !!x.fierce },
  };
}

const sameScene = (a: HappiScene, b: HappiScene): boolean =>
  (Object.keys({ ...a, ...b }) as (keyof HappiScene)[]).every((k) => a[k] === b[k]);

export const flatKeys = (v: PoseChannels): Keys => {
  const keys = {} as Keys;
  for (const c of CHANNELS) keys[c] = [[0, v[c]], [1, v[c]]] as FlowKey[];
  return keys;
};

function snapshot(keys: Keys, t: number): PoseChannels {
  const v = {} as PoseChannels;
  for (const c of CHANNELS) v[c] = flow(t, keys[c]);
  return v;
}

export interface HappiMatrices {
  rig: RigMatrices;
  cloud: CloudMatrices;
}

export interface HappiGuideInit {
  /** applied on mount, eased in from neutral like happi.js `data-pose` */
  pose?: PoseKey;
  /** life stage: cub 0, little .34, young .68, grown 1 (default). A changed value re-renders the rig at once, with no tween: swap it at `squash()`'s low point. */
  grow?: number;
  /** no clock, no idle: shows the pose's final frame (the H9 silhouettes) */
  frozen?: boolean;
}

export interface HappiGuideMotion {
  pose: DerivedValue<HappiMatrices>;
  /** the current life stage (HappiStage hands it to the rig) */
  grow: number;
  /** held props + ground of the current pose; changes only when the pose swaps them */
  scene: HappiScene;
  setPose: (pose: PoseKey) => void;
  setWeather: (f: number, slow?: boolean) => void;
  /** v12 expression overrides (whole-eye / mouth looks, wink, skeptic, fierce, droop, fluff); null clears them */
  express: (e: Expression | null) => void;
  nod: () => void;
  /** a ~0.6 s squash (.agents/happi.js boop); a rest frame under Reduce Motion, where the shot is already over */
  boop: () => void;
  /** the growth squash (.agents/happi.js stage()), scaled up because the size swaps in one step at SQUASH_LOW_MS; ~0.64 s */
  squash: () => void;
  stretch: () => void;
  look: (gx: number, gy: number, dur?: number) => void;
  nudge: (channel: Channel, value: number, dur?: number) => void;
}

export function useHappiGuideMotion(init?: HappiGuideInit): HappiGuideMotion {
  const grow = init?.grow ?? 1;
  const frozen = !!init?.frozen;
  const system = useReducedMotion();
  const reducedMotion = system || frozen; // frozen renders exactly the reduced-motion final frame
  const [isForeground, setIsForeground] = useState(AppState.currentState === 'active');

  const keysRef = useSharedValue<Keys>(flatKeys(NEUTRAL));
  const shotsRef = useSharedValue<Shots>({});
  const holdUntilRef = useSharedValue<number>(0);
  const holdRef = useSharedValue<number>(0);
  const sceneRef = useSharedValue<HappiScene>({});
  const extrasRef = useSharedValue<PoseExtras>(NO_EXTRAS);
  const [scene, setScene] = useState<HappiScene>({});
  const rowRef = useRef<PoseRow>(POSES[ActingPose.Rest]);
  const exprRef = useRef<Expression>({});
  const poseT = useSharedValue<number>(0);
  const idleClock = useSharedValue<number>(0);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => setIsForeground(state === 'active'));
    return () => sub.remove();
  }, []);

  const frame = useFrameCallback(({ timeSincePreviousFrame }) => {
    const dt = Math.min(timeSincePreviousFrame ?? 0, 64);
    poseT.value += dt;
    idleClock.value += dt;
  }, false);

  useEffect(() => {
    frame.setActive(isForeground && !reducedMotion);
    return () => frame.setActive(false);
  }, [frame, isForeground, reducedMotion]);

  const setPose = useCallback((poseKey: PoseKey): void => {
    const row: PoseRow = POSES[poseKey];
    const cur = snapshot(keysRef.value, poseT.value);
    keysRef.value = keysFor(cur, row);
    poseT.value = 0;
    holdUntilRef.value = row.hold >= 1000 ? row.hold + 200 : 0;
    holdRef.value = row.hold;
    rowRef.current = row;
    const { extras, scene: next } = compose(row, exprRef.current);
    extrasRef.value = extras;
    sceneRef.value = next;
    setScene((prev) => (sameScene(prev, next) ? prev : next));
  }, [keysRef, poseT, holdUntilRef, holdRef, sceneRef, extrasRef]);

  // mount-only: later pose changes belong to the caller's setPose, a second trigger here would apply each one twice
  const initialPose = useRef(init?.pose);
  useEffect(() => {
    if (initialPose.current) setPose(initialPose.current);
  }, [setPose]);

  const nudge = useCallback((channel: Channel, value: number, dur = 400): void => {
    const t = poseT.value;
    const from = flow(t, keysRef.value[channel]);
    keysRef.value = { ...keysRef.value, [channel]: [[t, from], [t + dur, value]] };
  }, [keysRef, poseT]);

  const setWeather = useCallback((f: number, slow = false): void => {
    nudge('f', f, slow ? 1600 : 600);
  }, [nudge]);

  // happi-360.html Happi.express(): modifiers add to the pose's own acting and merge into the last call's; null hands the face back to the pose
  const express = useCallback((e: Expression | null): void => {
    const x = (exprRef.current = e ? { ...exprRef.current, ...e } : {});
    const row = rowRef.current;
    const { extras, scene: next } = compose(row, x);
    extrasRef.value = extras;
    sceneRef.value = next;
    setScene((prev) => (sameScene(prev, next) ? prev : next));
    const clamp = (v: number): number => Math.min(1, Math.max(0, v));
    nudge('lidL', clamp(baseOf(row, 'lidL') + (x.winkL ? 1 : 0)), 160);
    nudge('browDropL', clamp(baseOf(row, 'browDropL') + (x.skeptic ? .56 : 0) + (x.fierce ? .48 : 0)), 200);
    nudge('browDropR', clamp(baseOf(row, 'browDropR') + (x.fierce ? .48 : 0)), 200);
    nudge('browAngL', baseOf(row, 'browAngL') + (x.skeptic ? 14 : 0) + (x.fierce ? 22 : 0), 200);
    nudge('browAngR', baseOf(row, 'browAngR') + (x.fierce ? -22 : 0), 200);
    nudge('earDrop', x.droop ? .85 : baseOf(row, 'earDrop'), 300);
  }, [nudge, extrasRef, sceneRef]);

  const look = useCallback((gx: number, gy: number, dur = 400): void => {
    if (poseT.value < holdUntilRef.value) return;
    nudge('gx', gx, dur);
    nudge('gy', gy, dur);
  }, [nudge, poseT, holdUntilRef]);

  const nod = useCallback((): void => {
    shotsRef.value = { ...shotsRef.value, head: { t0: poseT.value, keys: [[0, 0], [160, 5], [460, 0]] } };
  }, [shotsRef, poseT]);

  const boop = useCallback((): void => {
    const t0 = poseT.value;
    shotsRef.value = {
      ...shotsRef.value,
      sy: { t0, keys: [[0, 0], [110, -.055], [280, .035], [560, 0]] },
      sink: { t0, keys: [[0, 0], [110, 4], [280, -2.5], [560, 0]] },
      head: { t0, keys: [[0, 0], [120, -6], [320, 4], [580, 0]] },
    };
  }, [shotsRef, poseT]);

  const squash = useCallback((): void => {
    const t0 = poseT.value;
    shotsRef.value = {
      ...shotsRef.value,
      sy: { t0, keys: [[0, 0], [SQUASH_LOW_MS, -.09], [300, .06], [640, 0]] },
      sink: { t0, keys: [[0, 0], [SQUASH_LOW_MS, 5], [300, -3], [640, 0]] },
    };
  }, [shotsRef, poseT]);

  const stretch = useCallback((): void => {
    shotsRef.value = {
      ...shotsRef.value,
      sy: { t0: poseT.value, keys: [[0, 0], [260, .025], [700, 0]] },
      sink: { t0: poseT.value, keys: [[0, 0], [260, -3], [700, 0]] },
    };
  }, [shotsRef, poseT]);

  const pose = useDerivedValue<HappiMatrices>(() => {
    const t = reducedMotion ? 100000 : poseT.value;
    const idle = reducedMotion ? 0 : idleClock.value;
    const on: 0 | 1 = reducedMotion ? 0 : 1;
    const keys = keysRef.value;
    return {
      rig: channelsToRig(keys, shotsRef.value, t, idle, on, holdRef.value, sceneRef.value, grow, extrasRef.value),
      cloud: channelsToCloud(flow(t, keys.f), idle),
    };
  }, [reducedMotion, grow]);

  return { pose, grow, scene, setPose, setWeather, express, nod, boop, squash, stretch, look, nudge };
}
