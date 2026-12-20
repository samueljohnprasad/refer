// v12 expressive layer, ported from .agents/happi-360.html pose(): the looping accents, the asymmetric eye looks, the
// ear and gaze micro-life and the curl / air body states. Pure worklets; happiMotionEngine folds them into the rig.
import { seeded, wave } from '@/src/components/ui/motion/engine';
import { eyes as EYES } from './art';
import type { BabyFactors } from './baby';
import type { Accent, EyeStyle, PoseChannels } from './happiPoses';
import { matrix, type Matrix } from './pose';

export const clamp01 = (v: number): number => {
  'worklet';
  return Math.min(1, Math.max(0, v));
};
const easeOut = (p: number): number => {
  'worklet';
  return 1 - Math.pow(1 - p, 3);
};

/** the active accent's looping terms; each is 0 when its accent is not the pose's, and every one is 0 under Reduce Motion */
export interface Accents {
  cheerBounce: number; surfRock: number; floatBob: number; airFloat: number; ponderTap: number;
  /** peekaboo: 0 paws over the eyes .. 1 revealed; cover is its inverse and pop is the reveal's overshoot */
  peekOpen: number; peekCover: number; peekPop: number;
}

export function accentsOf(acc: Accent | '', on: number, it: number): Accents {
  'worklet';
  // a 2-beat cycle: covered for 44%, a quick reveal, open, then back under her paws. Reduce Motion shows it revealed.
  const cyc = (it % 2800) / 2800;
  const cycle = cyc < 0.44 ? 0 : cyc < 0.56 ? easeOut((cyc - 0.44) / 0.12) : cyc < 0.88 ? 1 : 1 - easeOut((cyc - 0.88) / 0.12);
  const peek = acc === 'peekaboo';
  const peekOpen = peek && on ? cycle : 1;
  return {
    cheerBounce: acc === 'cheerBounce' ? on * Math.abs(wave(it, 560)) : 0,
    surfRock: acc === 'surfRock' ? on * wave(it, 1250) : 0,
    floatBob: acc === 'floatBob' ? on * wave(it, 2100) : 0,
    airFloat: acc === 'airFloat' ? on * wave(it, 1300) : 0,
    ponderTap: acc === 'ponder' ? on * wave(it, 1100) : 0,
    peekOpen,
    peekCover: peek ? 1 - peekOpen : 0,
    peekPop: peek && peekOpen > 0.72 ? Math.sin(clamp01((peekOpen - 0.72) / 0.28) * Math.PI) : 0,
  };
}

/** degrees an accent adds to each shoulder and elbow (aR/eR keep the pose rows' pre-negated sign) */
export function armAccents(acc: Accent | '', a: Accents): { aL: number; eL: number; aR: number; eR: number } {
  'worklet';
  const peek = acc === 'peekaboo';
  const aPeek = peek ? -38 * a.peekCover + 82 * a.peekOpen : 0;
  const ePeek = peek ? -112 * a.peekCover + 28 * a.peekOpen : 0;
  return {
    aL: aPeek - 6 * a.cheerBounce + 12 * a.surfRock,
    eL: ePeek - 8 * a.cheerBounce,
    aR: aPeek + 4 * a.ponderTap - 6 * a.cheerBounce,
    eR: ePeek + 6 * a.ponderTap - 8 * a.cheerBounce,
  };
}

/** extra vertical bounce of the whole figure, in px (the hop is the `lift` channel; this is the accents') */
export function bounceOf(a: Accents, air: number): number {
  'worklet';
  return 5.5 * a.cheerBounce + 7 * a.peekPop + 4.5 * a.floatBob + air * (18 + 5.5 * a.airFloat);
}

/** the head tilt a peekaboo adds: it nods under her paws and snaps back on the reveal */
export function peekHead(acc: Accent | '', a: Accents, it: number): number {
  'worklet';
  return acc === 'peekaboo' ? 6 * Math.sin(it * 0.008) * a.peekCover - 4 * a.peekPop : 0;
}

/** a calm periodic eye dart (every ~2.6 s), the idle micro-saccade */
export function saccade(it: number, ph: number, on: number): { x: number; y: number } {
  'worklet';
  const cycle = Math.floor((it + ph * 9000) / 2600);
  return { x: on * (seeded(cycle, 11) - 0.5) * 1.1, y: on * (seeded(cycle, 23) - 0.5) * 0.7 };
}

/** an occasional ear flick on the left ear, in degrees */
export function earTwitch(it: number, ph: number, on: number): number {
  'worklet';
  const p = ((it + ph * 5800) % 5800) / 5800;
  return on * (p < 0.045 ? Math.sin((p / 0.045) * Math.PI) * 9 : 0);
}

/** the squash-stretch of the head: peekaboo pops it, cheerBounce pulses it */
export const headSquash = (v: PoseChannels, a: Accents): number => {
  'worklet';
  return v.headSq + 0.045 * a.peekPop + 0.03 * a.cheerBounce;
};

// --- eyes ---

/** one eye's draw state: every number is a plain value the rig binds to its own slot */
export interface EyeLook {
  /** the open eye (white + pupil + brow mask) squashed about its socket by the lid, and its opacity */
  lid: Matrix; open: number;
  happy: number; closed: number;
  /** opacity of the style's own art (star, kawaii, laugh, shock) */
  alt: number;
  /** pupil scale about its own centre */
  pup: Matrix;
  /** the rotatable brow-cutter mask: where it sits and whether it shows */
  brow: Matrix; browOn: number;
}

export function eyeLook(
  i: 0 | 1, v: PoseChannels, blink: number, joy: number, style: EyeStyle | '', pupBoost: number,
): EyeLook {
  'worklet';
  const e = EYES[i];
  const lidV = clamp01(v.lid + (i ? v.lidR : v.lidL));
  const lid = lidV + (1 - lidV) * blink;
  const closedArc = clamp01((lid - 0.74) / 0.16);
  const shock = style === 'shockL' && i === 0;
  const sleep = style === 'sleep';
  const kawaii = style === 'kawaii';
  const alt = style === 'star' || style === 'laugh' || shock;
  const normal = !alt && !kawaii && !sleep;
  const bDrop = clamp01(i ? v.browDropR : v.browDropL);
  const pupil = e.pupil;
  const s = Math.max(0.28, (v.pup + (i ? v.pupR : v.pupL)) * pupBoost);
  return {
    lid: matrix(0, 0, 0, e.patch.cx, e.patch.cy, 1, Math.max(0.26, 1 - lid * 0.78)),
    open: normal ? (1 - joy) * (1 - closedArc) : 0,
    happy: normal ? joy * (1 - closedArc) : 0,
    closed: sleep ? 1 : normal || kawaii ? closedArc : 0,
    alt: alt ? 1 : kawaii ? 1 - closedArc * 0.85 : 0,
    pup: matrix(0, 0, 0, pupil.cx, pupil.cy, s, s),
    brow: matrix(0, bDrop * 17, i ? v.browAngR : v.browAngL, e.patch.cx, e.patch.cy - 12, 1, 1),
    browOn: bDrop > 0.02 && normal ? 1 : 0,
  };
}

// --- body states ---

/** the growth factors with the curled posture folded in: the floor-loaf torso, neck and legs of happi-360.html's `lay` */
export type BodyFactors = BabyFactors & { hipDrop: number; lay: number; curl: number };

export function withBody(f: BabyFactors, curl: number): BodyFactors {
  'worklet';
  const a = f.a;
  const lay = curl;
  const torsoSy = (1 - 0.28 * a) * (1 - 0.38 * lay - 0.06 * curl);
  const torsoDrop = f.torsoDrop + (14.5 - 10.8 * a) * lay;
  const neckDrop = torsoDrop + 75 * (1 - torsoSy) + (15.5 - 10.5 * a) * lay + 6 * curl;
  return {
    ...f, hipDrop: f.torsoDrop, lay, curl,
    torsoSx: (1 + 0.04 * a) * (1 + 0.32 * lay + 0.12 * curl),
    torsoSy, torsoDrop, neckDrop,
    shY: neckDrop - 1.2 * a - 5.5 * lay,
    legSy: (1 - 0.38 * a) * (1 - 0.12 * lay - 0.12 * curl),
    legIn: f.legIn * (1 - lay),
  };
}

/** where the curled head and body sit sideways: the spine leans away from the turn, so both are functions of yaw */
export function layOffsets(rad: number, lay: number, curl: number): { headDx: number; bodyDx: number; spineX: number } {
  'worklet';
  const spineX = Math.sin(rad - 0.68);
  return { spineX, headDx: (25 - 14 * curl) * spineX * lay, bodyDx: (-24 + 12 * curl) * spineX * lay };
}
