// Boop, Pet and gaze, ported from .agents/happi.js and .agents/home.html. None of it earns, counts or has a limit.
// Reduce Motion: Boop and Pet change Happi's expression without moving it, and the eyes stay centred.
import { useEffect, useRef } from 'react';
import type { GestureResponderEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Easing, withTiming, type SharedValue } from 'react-native-reanimated';
import { NEUTRAL, POSES, type PoseKey } from '@/src/components/ui/happy-scene/happiPoses';
import type { HappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import type { DenLayout, Rect } from './denLayout';

const GAZE_IDLE_MS = 2200;
const CHEEK_HOLD_MS = 900;
const OPEN_SMILE = 0.6;
const HEAD_ZONE = 0.45; // the top share of Happi that counts as the head
const RUB_TRAVEL = 28;
const RUB_COOLDOWN_MS = 1400;
const TAP_SLOP = 10;
const TAP_MS = 400;
const SWAY = { duration: 550, easing: Easing.bezier(0.22, 0.7, 0.2, 1) };

interface Touch { x: number; y: number; at: number }
const NO_TOUCH: Touch = { x: -1e9, y: -1e9, at: 0 };

const clamp = (v: number, limit: number): number => Math.max(-limit, Math.min(limit, v));
const inside = (r: Rect, x: number, y: number): boolean =>
  Math.abs(x - r.left - r.width / 2) <= r.width / 2 && Math.abs(y - r.top - r.height / 2) <= r.height / 2;
const overHead = (r: Rect, x: number, y: number): boolean => inside({ ...r, height: r.height * HEAD_ZONE }, x, y);

// a tap is a short touch that stays put and starts on Happi; a scroll or a drag is not
const isTap = (t: Touch, x: number, y: number, body: Rect): boolean =>
  [Math.hypot(x - t.x, y - t.y) < TAP_SLOP, Date.now() - t.at < TAP_MS, inside(body, t.x, t.y)].every(Boolean);

const travelled = (anchor: number | null, x: number): boolean => Math.abs(x - (anchor ?? x)) > RUB_TRAVEL;
const cooled = (lastAt: number): boolean => Date.now() - lastAt > RUB_COOLDOWN_MS;
const isRub = (anchor: number | null, x: number, lastAt: number): boolean => travelled(anchor, x) && cooled(lastAt);
const keepAnchor = (anchor: number | null, x: number): number => anchor ?? x;

const point = (e: GestureResponderEvent): { x: number; y: number } => ({ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY });

interface Args {
  motion: HappiGuideMotion;
  layout: DenLayout;
  pose: PoseKey;
  camera: SharedValue<number>;
  reducedMotion: boolean;
}

export interface DenTouch {
  /** spread onto a childless View that covers the hero, so locationX/Y are hero points */
  surface: {
    onTouchStart: (e: GestureResponderEvent) => void;
    onTouchMove: (e: GestureResponderEvent) => void;
    onTouchEnd: (e: GestureResponderEvent) => void;
    onTouchCancel: () => void;
  };
  boop: () => void;
}

export function useDenTouch({ motion: { nudge, nod, boop: squash }, layout, pose, camera, reducedMotion }: Args): DenTouch {
  const { body, width } = layout;
  const rest = useRef({ ...NEUTRAL, ...POSES[pose] }); // where the pose itself holds cheek and mouth
  rest.current = { ...NEUTRAL, ...POSES[pose] };
  const timers = useRef<{ gaze?: ReturnType<typeof setTimeout>; cheek?: ReturnType<typeof setTimeout> }>({});
  const start = useRef<Touch>(NO_TOUCH);
  const rub = useRef<{ anchor: number | null; lastAt: number }>({ anchor: null, lastAt: 0 });

  // the idle timer that would settle the camera dies with the hero's Happi, and the camera outlives it
  useEffect(() => () => {
    clearTimeout(timers.current.gaze);
    clearTimeout(timers.current.cheek);
    camera.value = withTiming(0, SWAY);
  }, [camera]);

  // a happy cheek; under Reduce Motion also an open smile, so the change shows in poses whose cheek is already up
  const express = (): void => {
    nudge('cheek', 1, 160);
    nudge('mouth', Math.min(1, rest.current.mouth + OPEN_SMILE * Number(reducedMotion)), 160);
    clearTimeout(timers.current.cheek);
    timers.current.cheek = setTimeout(() => {
      nudge('cheek', rest.current.cheek, 500);
      nudge('mouth', rest.current.mouth, 500);
    }, CHEEK_HOLD_MS);
  };

  const boop = (): void => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    return reducedMotion ? express() : squash();
  };

  const pet = (): void => {
    express();
    if (!reducedMotion) nod();
  };

  const settle = (): void => {
    nudge('gx', 0, 600);
    nudge('gy', 0, 600);
    camera.value = withTiming(0, SWAY);
  };

  // eyes follow the touch and the camera leans toward it; both settle after ~2 s idle
  const lookAt = (x: number, y: number): void => {
    if (reducedMotion) return;
    nudge('gx', clamp(((x - body.left - body.width / 2) / body.width) * 7, 4), 240);
    nudge('gy', clamp(((y - body.top - body.height * 0.3) / body.height) * 5, 3), 240);
    camera.value = withTiming(clamp((x - width / 2) / (width / 2), 1), SWAY);
    clearTimeout(timers.current.gaze);
    timers.current.gaze = setTimeout(settle, GAZE_IDLE_MS);
  };

  // rubbing across the head: the finger stays over it and travels sideways
  const followHead = (x: number, y: number): void => {
    rub.current.anchor = overHead(body, x, y) ? keepAnchor(rub.current.anchor, x) : null;
  };

  const petIfRubbed = (x: number): void => {
    if (!isRub(rub.current.anchor, x, rub.current.lastAt)) return;
    rub.current = { anchor: null, lastAt: Date.now() };
    pet();
  };

  const onTouchStart = (e: GestureResponderEvent): void => {
    const { x, y } = point(e);
    start.current = { x, y, at: Date.now() };
    rub.current.anchor = null;
    lookAt(x, y);
  };

  const onTouchMove = (e: GestureResponderEvent): void => {
    const { x, y } = point(e);
    lookAt(x, y);
    followHead(x, y);
    petIfRubbed(x);
  };

  const onTouchEnd = (e: GestureResponderEvent): void => {
    const { x, y } = point(e);
    const from = start.current;
    start.current = NO_TOUCH;
    if (isTap(from, x, y, body)) boop();
  };

  const onTouchCancel = (): void => {
    start.current = NO_TOUCH;
  };

  return { surface: { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel }, boop };
}
