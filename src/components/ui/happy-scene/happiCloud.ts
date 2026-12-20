// The thought-cloud prop beside Happi: how heavy the thought feels (f, 0 clear..1 heavy), ported verbatim from happi.js.
// Split out of happiMotionEngine.ts (AGENTS.md's 300-line cap); the engine re-exports it, so callers are unchanged.
import { wave } from '@/src/components/ui/motion/engine';
import { matrix, type Matrix } from '@/src/components/ui/happy-scene/pose';

const clamp01 = (v: number): number => {
  'worklet';
  return Math.min(1, Math.max(0, v));
};
// thought-cloud colour: clear (#e4eee0) to heavy (#a9bfa0), by weather `f`
const mix = (a: string, b: string, p: number): string => {
  'worklet';
  const h = (x: string): number[] => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * clamp01(p))).join(',')})`;
};

export interface CloudMatrices {
  sun: Matrix; sunOpacity: number; rays: Matrix;
  cloud: Matrix; cloudFill: string;
  c0: Matrix; c1: Matrix; c2: Matrix; puffOpacity: number; c3Opacity: number;
}

// thought-cloud prop: how heavy the thought feels (f, 0 clear..1 heavy), ported verbatim from happi.js.
// Rain was in the handoff spec but never shipped in the approved happi.js — matching the approved build, not the spec.
export function channelsToCloud(f: number, idleTime: number): CloudMatrices {
  'worklet';
  const clear = 1 - f;
  const part = clamp01((clear - .6) / .35);
  const angle = (-10 + 80 * clear) * Math.PI / 180;
  return {
    sun: matrix(240 + 30 * Math.cos(angle), 44 - 30 * Math.sin(angle)),
    sunOpacity: clamp01(1.15 - f * 1.4),
    rays: matrix(0, 0, (idleTime / 40000) * 360 % 360),
    cloud: matrix(1.5 * wave(idleTime, 7000), 0),
    cloudFill: mix('#e4eee0', '#a9bfa0', f),
    c0: matrix(-12 * part, 2 * part, 0, 229, 30, 1 - .3 * part, 1 - .3 * part),
    c1: matrix(0 * part, -7 * part, 0, 245, 22, 1 - .3 * part, 1 - .3 * part),
    c2: matrix(12 * part, 3 * part, 0, 260, 31, 1 - .3 * part, 1 - .3 * part),
    puffOpacity: 1 - .6 * part,
    c3Opacity: 1 - part,
  };
}
