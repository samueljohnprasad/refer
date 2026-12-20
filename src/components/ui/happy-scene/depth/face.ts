// The head's parts for a yaw (.agents/happi.js pose() section 5): ears, eyes, crown tufts, nose and mouth.
import { eyes as EYES, PIVOT } from "../art";
import { matrix, type Matrix } from "../pose";
import { mouthPath } from "./morph";
import { clamp01, projectEye, type EyeProjection } from "./project";
import { layer } from "./turn";
import type { Slots, Turn } from "./types";

/** ears: the near one comes forward of the head at profile, both slide and compress with the turn */
export function ears({ s, c, as, ac, f, a, d, w, headTilt, whip }: Turn): Slots<"earLB" | "earLF" | "earRB" | "earRF"> {
  "worklet";
  const earWiggle = (0.5 * (headTilt - d.vHead * c) + d.earIdle + w.g * 3.8 * w.earSwing) * f.earSway;
  const earStep = w.g * 3 * w.cosW * s;
  const near = as > 0.42;
  const frontL = near && s > 0, frontR = near && s < 0;
  const compress = (0.85 + 0.15 * ac) * f.earS;
  const xL = 131 - 51.3 * c + (s < 0 ? 12 * s : -6 * s);
  const xR = 131 + 53.1 * c + (s > 0 ? 12 * s : -6 * s);
  // v12 ear acting: a drooped ear (earDrop > 0) slides out and down, a swept-back one (< 0) lifts; the spin whips both
  const dropDx = Math.max(0, d.earDrop) * 7 * c;
  const dropDy = 4.2 * a + Math.max(0, d.earDrop) * 10 - Math.min(0, d.earDrop) * 5 + 5.5 * d.pitch;
  const earL = matrix(xL - 79.7 - dropDx, dropDy + (frontL ? 3.5 : -1.5) * as, -earWiggle * c - earStep + d.earRotL - whip * 1.1, PIVOT.earL[0], PIVOT.earL[1], compress, f.earS);
  const earR = matrix(xR - 184.1 + dropDx, dropDy + (frontR ? 3.5 : -1.5) * as, earWiggle * c + earStep + d.earRotR - whip * 1.1, PIVOT.earR[0], PIVOT.earR[1], compress, f.earS);
  return { earLB: layer(earL, !frontL), earLF: layer(earL, frontL), earRB: layer(earR, !frontR), earRF: layer(earR, frontR) };
}

/** where one eye socket lands for the turn; `sx` already carries the growth stage's bigger eyes */
export interface Eye {
  p: EyeProjection;
  dx: number; sx: number;
  patch: (typeof EYES)[number]["patch"];
  m: Matrix;
}

export function eyeOf({ rad, s, c, f, a, d }: Turn, i: 0 | 1): Eye {
  "worklet";
  const p = projectEye(i, rad, s, c);
  const patch = EYES[i].patch;
  const dx = p.dx + (i === 0 ? 2.8 : -2.8) * a * Math.max(0, c);
  // v12 per-eye scale: a puzzled Happi has one wide eye and one narrowed
  const size = f.eyeS * (i === 0 ? d.eyeSL : d.eyeSR);
  const sx = p.sx * size;
  return {
    p, dx, sx, patch,
    m: matrix(dx, f.faceDrop, 0, patch.cx, patch.cy, sx, size),
  };
}

export function eyePair(t: Turn): [Eye, Eye] {
  "worklet";
  return [eyeOf(t, 0), eyeOf(t, 1)];
}

/** eyes: each socket lands by the turn; a hidden one fades */
export function eyeSlots([l, r]: [Eye, Eye]): Slots<"eyeL" | "eyeR"> {
  "worklet";
  return { eyeL: layer(l.m, l.p.visible), eyeR: layer(r.m, r.p.visible) };
}

/** face: tufts, gaze, nose and mouth ride the muzzle that swings toward her facing */
export function face({ s, c, as, f, a, d, whip }: Turn): Slots<"tufts" | "pupils" | "nose" | "mouthWrap" | "smile" | "mouthOpen" | "mouthCustom" | "fluff"> {
  "worklet";
  const gazeX = d.gx * 0.32 * Math.max(0, c);
  const noseX = 131.75 * c + 131 * (1 - c) + (70.5 + 4.8 * as) * s + gazeX;
  const noseAgeS = 1 - 0.22 * a;
  const mouthAgeS = 1 - 0.18 * a;
  const open = d.mouth > 0.03;
  const custom = d.customMouth > 0;
  const openX = 131.75 + (70.5 + 4.5 * as) * s + gazeX;
  const openSx = Math.max(0.45, 0.45 + 0.55 * Math.max(0, c));
  const tuftAge = 1 - 0.15 * a;
  return {
    tufts: layer(matrix(4.5 * (c - 1) + 9.5 * s, 1.2 * as - 3.5 * d.pitch, -s * 8 - whip * 1.6, 135.5, 41.6, (0.72 + 0.28 * Math.max(0, c)) * tuftAge, tuftAge), c > -0.35),
    pupils: { matrix: matrix(d.gx + s * 3.2, d.gy) },
    nose: layer(matrix(noseX - 131.75, f.faceDrop - 1.4 * a + d.gy * 0.25 - 1.2 * as, -12 * s * as, 131.75, 123.75, Math.max(0.68, 0.68 + 0.32 * Math.max(0, c)) * noseAgeS, noseAgeS), c > -0.12),
    mouthWrap: layer(matrix(0, f.faceDrop - 2.4 * a + d.gy * 0.25 + 1.2 * as, 0, 131.75 + (70.5 + 5 * as) * s, 133.5, mouthAgeS, mouthAgeS), c > -0.08),
    smile: { d: mouthPath(s, c, d.gx), opacity: open || custom ? 0 : 1 },
    mouthOpen: layer(matrix(openX - 131.75, 0, 0, 131.75, 134.5, openSx, Math.max(0.01, d.mouth)), open && !custom),
    // a custom mouth (or the snore) sits where the open mouth does, a touch lower
    mouthCustom: layer(matrix(openX - 131.75, 0, 0, 131.75, 135, openSx, 1), custom),
    // puffed cloud-edge cheeks only show from the front
    fluff: { opacity: c > 0.35 ? clamp01((c - 0.35) / 0.35) : 0 },
  };
}
