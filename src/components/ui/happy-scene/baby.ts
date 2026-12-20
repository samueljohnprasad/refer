// ponytail: Cub..Grown proportions, ported from the `baby` terms in .agents/happi.js pose() at yaw 0, standing.
// grow: 0 cub, .34 little, .68 young, 1 grown (the default look). Every factor is the identity at grow 1,
// so rigs that never pass `grow` render exactly as before.
import { eyes } from "./art";
import { matrix, type Matrix } from "./pose";

function clamp01(v: number): number {
  "worklet";
  return Math.min(1, Math.max(0, v));
}

export function babyFactors(grow: number) {
  "worklet";
  const a = 1 - clamp01(grow); // 1 cub .. 0 grown
  const torsoSy = 1 - 0.28 * a;
  const torsoDrop = 28.5 * 0.38 * a; // hips sink as the legs shorten
  const neckDrop = torsoDrop + 75 * (1 - torsoSy);
  return {
    a,
    rootS: 1 - 0.22 * a,
    shadowS: (1 - 0.22 * a) * (1 - 0.06 * a),
    shadowSy: 1 - 0.12 * a,
    legSx: 1 - 0.04 * a,
    legSy: 1 - 0.38 * a,
    legIn: 2.2 * a,
    torsoDrop,
    torsoSx: 1 + 0.04 * a,
    torsoSy,
    neckDrop,
    shY: neckDrop - 1.2 * a, // shoulders ride the neck
    armW: 1 - 0.08 * a,
    armS: 1 - 0.25 * a,
    headSx: 1 + 0.08 * a,
    headSy: 1 + 0.04 * a,
    faceDrop: 5.8 * a,
    eyeS: 1 + 0.06 * a,
    pup: 1 + 0.11 * a,
    earS: 1 - 0.05 * a,
    earSway: 1 + 0.28 * a,
    heartS: 1 - 0.18 * a,
    breathAmp: 0.014 + 0.005 * a,
    breathPeriod: 3200 * (1 - 0.16 * a),
    headAmp: 1.5 + 0.6 * a,
    headPeriod: 4400 - 700 * a,
  };
}
export type BabyFactors = ReturnType<typeof babyFactors>;

export interface BabyMatrices {
  legL: Matrix; legR: Matrix; belly: Matrix; tufts: Matrix;
  eyeL: Matrix; eyeR: Matrix; nose: Matrix; mouthWrap: Matrix;
}

/** the parts whose baby transform never changes with the pose */
export function babyMatrices(f: BabyFactors): BabyMatrices {
  "worklet";
  const a = f.a;
  const [l, r] = eyes;
  return {
    legL: matrix(f.legIn, f.torsoDrop, 0, 111.5, 214, f.legSx, f.legSy),
    legR: matrix(-f.legIn, f.torsoDrop, 0, 148.5, 214, f.legSx, f.legSy),
    belly: matrix(0, -2.5 * a, 0, 130, 204, 1 + 0.05 * a, 1 + 0.08 * a),
    tufts: matrix(0, 0, 0, 135.5, 41.6, 1 - 0.15 * a, 1 - 0.15 * a),
    eyeL: matrix(2.8 * a, f.faceDrop, 0, l.patch.cx, l.patch.cy, f.eyeS, f.eyeS),
    eyeR: matrix(-2.8 * a, f.faceDrop, 0, r.patch.cx, r.patch.cy, f.eyeS, f.eyeS),
    nose: matrix(0, f.faceDrop - 1.4 * a, 0, 131.75, 123.75, 1 - 0.22 * a, 1 - 0.22 * a),
    mouthWrap: matrix(0, f.faceDrop - 2.4 * a, 0, 131.75, 133.5, 1 - 0.18 * a, 1 - 0.18 * a),
  };
}

/** 0 hidden .. 1 full: the crown's second tuft grows in between grow .10 and .62 */
export const tuftSprout = (grow: number): number => clamp01((grow - 0.1) / 0.52);

/** the paw pad rides the forearm's scale, so happi.js counter-scales it (padAgeS / armW, padAgeS / armS) to stay round;
 *  static per grow, hence a plain SVG transform rather than an animated slot. undefined at grow 1 */
export function babyPadTransform(grow: number, cx: number, cy: number): string | undefined {
  const a = 1 - clamp01(grow);
  if (a === 0) return undefined;
  const padS = 1 - 0.08 * a;
  const m = matrix(0, 0, 0, cx, cy, padS / (1 - 0.08 * a), padS / (1 - 0.25 * a));
  return `matrix(${m.join(" ")})`;
}
