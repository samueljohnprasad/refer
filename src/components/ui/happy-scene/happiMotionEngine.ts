// ponytail: worklet math ported verbatim from the finalized .agents/happi.js (pose()/keysFor()/splice()).
// Reuses flow()/wave()/seeded() from the shared motion engine and matrix() from the happy-scene rig — no
// reinvented math. One continuous worklet evaluated every frame; gestures (nod/stretch/look/nudge) are
// additive "shots" or direct channel-track overrides, not discrete withTiming/withSequence tweens.
import { flow, type FlowKey } from '@/src/components/ui/motion/flow';
import { wave, seeded } from '@/src/components/ui/motion/engine';
import { matrix, type Matrix } from '@/src/components/ui/happy-scene/pose';
import { eyes as EYES, PIVOT } from '@/src/components/ui/happy-scene/art';
import { babyFactors, babyMatrices } from '@/src/components/ui/happy-scene/baby';
import { legMatrices, tailMatrix } from '@/src/components/ui/happy-scene/depth/trunk';
import { turnOf } from '@/src/components/ui/happy-scene/depth/turn';
import type { RigDrive } from '@/src/components/ui/happy-scene/depth/types';
import {
  accentsOf, armAccents, bounceOf, earTwitch, eyeLook, headSquash, layOffsets, peekHead, saccade, withBody,
  type EyeLook,
} from './happiExpress';
import { NEUTRAL, NO_EXTRAS, type PoseChannels, type PoseRow, type HappiScene, type PoseExtras, type PropKind, type EyeStyle } from './happiPoses';

const NO_GEAR = {};

export type Channel = keyof PoseChannels;
export const CHANNELS = Object.keys(NEUTRAL) as Channel[];
export type Keys = Record<Channel, FlowKey[]>;
export interface Shot { t0: number; keys: FlowKey[] }
export type Shots = Partial<Record<'head' | 'sink' | 'sy', Shot>>;

const PHASE = seeded(7, 3);
// happi.js shRadius (39) grows 4% on a cub, so each shoulder sits 1.56 further out from the neck
const SHOULDER_SPREAD = 39 * 0.04;
const clamp01 = (v: number): number => {
  'worklet';
  return Math.min(1, Math.max(0, v));
};
const easeOutCubic = (p: number): number => {
  'worklet';
  return 1 - Math.pow(1 - p, 3);
};
// blink every ~3.7s: close 110ms, hold 40, reopen 190 ease-out
function blink(t: number): number {
  'worklet';
  const p = t % 3700;
  return p < 110 ? p / 110 : p < 150 ? 1 : p < 340 ? 1 - easeOutCubic((p - 150) / 190) : 0;
}

export function keysFor(from: PoseChannels, pose: PoseRow): Keys {
  'worklet';
  const h = pose.hold;
  const keys = {} as Keys;
  for (const c of CHANNELS) {
    const a = from[c];
    const poseValue = (pose as unknown as Record<string, number | undefined>)[c];
    // f (weather) and pitch (the head's tilt up/down, set by the Lab) keep their value across a pose unless the row sets them
    const b = c === 'f' || c === 'pitch' ? (poseValue !== undefined ? poseValue : a) : (poseValue !== undefined ? poseValue : NEUTRAL[c]);
    keys[c] = c[0] === 'a' && Math.abs(b - a) > 20
      ? [[0, a], [h * .25, a - Math.sign(b - a) * 6], [h, b]]
      : [[0, a], [h * .2, a], [h, b]];
  }
  // sy/lift stay flat (1/0) unless a pose sets `hop`, matching happi.js exactly (its per-pose `sy` target is
  // likewise inert there; only `stretch()`'s one-shot and `hop` move it).
  keys.lift = pose.hop ? [[0, 0], [260, 0], [520, 13], [780, 0], [h, 0]] : [[0, 0], [h, 0]];
  keys.sy = pose.hop ? [[0, 1], [260, .93], [470, 1.06], [780, .88], [960, 1.03], [1150, 1]] : [[0, 1], [1, 1]];
  return keys;
}

function shotValue(shot: Shot | undefined, t: number): number {
  'worklet';
  if (!shot) return 0;
  return flow(t - shot.t0, shot.keys);
}

export interface RigMatrices {
  shadow: Matrix; root: Matrix; body: Matrix; heart: Matrix;
  armL: Matrix; armLFront: Matrix; foreL: Matrix;
  armR: Matrix; foreR: Matrix;
  head: Matrix; earL: Matrix; earR: Matrix; face: Matrix;
  /** v12: each eye's lid, open/happy/closed/alt art, pupil and brow mask, so the two eyes act independently */
  eyeLooks: [EyeLook, EyeLook];
  pupils: Matrix;
  smileOpacity: number; mouthOpenOpacity: number; mouthOpenMatrix: Matrix;
  /** the pose's custom mouth (or the snore, or peekaboo's laugh once her paws open): 1 when it replaces the smile */
  mouthCustomOpacity: number;
  stage: Matrix;
  propL: PropPlacement; propR: PropPlacement;
  detail: PropDetail;
  // cub proportions (baby.ts) + palm pads; identity / 0 for a grown figure with no palm pose
  upperL: Matrix; upperR: Matrix; foreWrapL: Matrix; foreWrapR: Matrix;
  legL: Matrix; legR: Matrix; belly: Matrix; tufts: Matrix;
  eyeL: Matrix; eyeR: Matrix; nose: Matrix; mouthWrap: Matrix;
  padL: number; padR: number;
  /** the curled posture's tail, drawn over her legs when the curl is far enough in (identity / hidden otherwise) */
  tailCurl: { matrix: Matrix; opacity: number };
  /** the live channels depth mode (a rig given a yaw) turns into one frame */
  drive: RigDrive;
}

export interface PropPlacement { matrix: Matrix; opacity: number; sway: Matrix }
export interface DropFrame { matrix: Matrix; opacity: number }
// small idle loops inside props and ground: jar thought bob, lantern glow/flame, flag cloth, water drops, sprout
export interface PropDetail {
  bob: Matrix; glow: Matrix; flame: Matrix; cloth: Matrix;
  drops: [DropFrame, DropFrame, DropFrame];
  sprout: Matrix;
  /** the sleeping mouth's snore bubble, swelling and shrinking with her breath */
  snoreBubble: Matrix;
}

function propSway(kind: PropKind | undefined, it: number, t: number): number {
  'worklet';
  switch (kind) {
    case 'lantern': return 4 * wave(it, 2600) + 1.5 * wave(it, 1500, .3);
    case 'frame': return 3 * wave(it, 3400, .1);
    case 'lens': return 2.5 * wave(it, 2400, .4);
    case 'can': return -24 * clamp01((t - 900) / 400) + 2 * wave(it, 2000);
    case 'jar': return 2 * wave(it, 3000, .2);
    case 'flag': return 2 * wave(it, 3600, .5);
    default: return 0;
  }
}

// props stay upright in the paw (counter-rotate the arm) and appear once the paw arrives:
// happi.js `rotate(-world paw) translate(paw) scale(k)` collapses to one matrix with translation = paw
function placeProp(paw: readonly [number, number], world: number, grow: number, kind: PropKind | undefined, it: number, t: number): PropPlacement {
  'worklet';
  const th = (-world * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th);
  const k = .92 + .08 * easeOutCubic(grow);
  return {
    matrix: [c * k, s * k, -s * k, c * k, paw[0], paw[1]],
    opacity: grow > 0 ? easeOutCubic(grow) : 0,
    sway: matrix(0, 0, propSway(kind, it, t)),
  };
}

/** `age` 0 cub .. 1 grown (default); `extras` = the active pose's palm/wave/accent traits */
export function channelsToRig(
  keys: Keys, shots: Shots, t: number, idleTime: number, on: 0 | 1, hold = 0, scene?: HappiScene,
  age = 1, extras: PoseExtras = NO_EXTRAS,
): RigMatrices {
  'worklet';
  const sc = scene ?? {};
  const f = babyFactors(age);
  const v = {} as PoseChannels;
  for (const c of CHANNELS) v[c] = flow(t, keys[c]);
  const lag = (c: Channel): number => flow(Math.max(0, t - 90), keys[c]) - v[c];
  const it = idleTime, ph = PHASE;
  // v12 accents, body states and head pitch: all 0 / identity for the poses that predate them
  const acc = accentsOf(extras.accent, on, it);
  const arm = armAccents(extras.accent, acc);
  const curl = clamp01(v.curl), air = clamp01(v.air), pitch = Math.max(-1, Math.min(1, v.pitch));
  const fb = withBody(f, curl);
  const lay = layOffsets(0, curl, curl);
  const bm = babyMatrices({ ...f, faceDrop: f.faceDrop - 7.5 * pitch });
  // happi.js accent "wave": the forearm swings 13deg on a 680ms beat between 1150ms and 4300ms of the pose
  const waving = extras.wave ? 13 * wave(t - 1150, 680) * clamp01((t - 1150) / 300) * clamp01((4300 - t) / 300) : 0;
  const palm = (on1: boolean): number => (on1 ? clamp01((t - hold * .5) / 250) : 0);

  const aL = v.aL + on * (2 * wave(it, 3000, ph) + 1 * wave(it, 1800, ph + .3)) + arm.aL;
  const eL = v.eL + .45 * lag('aL') + on * 2.5 * wave(it, 2200, ph + .6) + waving + arm.eL;
  const aR = v.aR + on * (2 * wave(it, 4000, ph + .35) + 1 * wave(it, 2600, ph + .1)) + arm.aR;
  const eR = v.eR + .45 * lag('aR') + on * 2.5 * wave(it, 2800, ph + .9) + arm.eR;
  const leanBase = v.lean + on * .8 * wave(it, 5200, ph + .2);
  const leanFlat = 14 * air + 5 * acc.surfRock;
  const lean = (leanBase + leanFlat) * (1 - curl);
  const shift = v.shift + on * 1.2 * wave(it, 4800, ph + .5) * (1 - .7 * curl) + 3.5 * acc.surfRock;
  const bounce = bounceOf(acc, air);
  const lift = v.lift + bounce;
  const head = v.head + peekHead(extras.accent, acc, it) - .45 * flow(Math.max(0, t - 110), keys.lean)
    + on * f.headAmp * wave(it, f.headPeriod, ph) + shotValue(shots.head, t);
  const squash = headSquash(v, acc);
  const headSx = f.headSx / Math.pow(squash, .45), headSy = f.headSy * squash;
  const earIdle = on * 1.2 * wave(it, 4400, ph + .15);
  const ear = (.5 * (head - v.head) + earIdle) * f.earSway;
  const earDropRot = v.earDrop * 26;
  const earRotL = v.earL - earDropRot - earTwitch(it, ph, on), earRotR = v.earR + earDropRot;
  const earDx = Math.max(0, v.earDrop) * 7;
  const earDy = 4.2 * f.a + Math.max(0, v.earDrop) * 10 - Math.min(0, v.earDrop) * 5 + 5.5 * pitch;
  const sy = v.sy;
  const sx = 1 / Math.pow(sy, .6);
  const sac = saccade(it, ph, on);
  const gx = v.gx + sac.x + on * .6 * wave(it, 4800, ph + .4);
  const gy = v.gy - 3.2 * pitch + sac.y + on * .4 * wave(it, 3600, ph + .2);
  const blinkLid = on ? blink(it + ph * 3700) : 0;
  const heartBeat = (it % 1600) / 1600;
  const hs = f.heartS * (1 + on * (heartBeat < .15 ? Math.sin((heartBeat / .15) * Math.PI) * .08 : 0));

  const [fx, fy] = PIVOT.floor;
  const breath = 1 + on * f.breathAmp * (1 + .75 * curl) * wave(it, extras.breath * (1 - .16 * f.a), ph);
  const bodySquash = breath * (v.sy + shotValue(shots.sy, t));
  const bodySx = 1 / Math.pow(bodySquash, .6);
  const joy = clamp01((v.cheek - .6) / .1);
  // peekaboo's eyes turn kawaii, and her mouth a laugh, once her paws open
  const peek = extras.accent === 'peekaboo';
  const style: EyeStyle | '' = peek ? (acc.peekOpen > .65 ? 'kawaii' : '') : extras.eyeStyle;
  const customMouth = sc.snooze ? 1 : peek ? (acc.peekOpen > .65 ? 1 : 0) : sc.mouthStyle ? 1 : 0;
  const eyeL = eyeLook(0, v, blinkLid, joy, style, f.pup);
  const eyeR = eyeLook(1, v, blinkLid, joy, style, f.pup);
  const propGrow = clamp01((t - hold * .45) / 260);
  const pour = clamp01((t - 1200) / 200) * on;
  const drop = (i: number): DropFrame => {
    const p = ((it + seeded(i) * 700) % 700) / 700;
    return { matrix: matrix(-2 * p, 4 + 42 * p * p), opacity: pour * Math.sin(Math.PI * p) };
  };
  const sproutGrow = .7 + .3 * easeOutCubic(clamp01((t - 1400) / 1800));
  // a cub's shorter arm: the forearm rides the scaled elbow (22 = upper-arm length), the upper arm only scales in place
  const elbowDy = -22 * (1 - f.armS);
  const upper = (p: readonly [number, number]): Matrix => matrix(0, 0, 0, p[0], p[1], f.armW, f.armS);
  const fore = (angle: number, p: readonly [number, number]): Matrix => matrix(0, 0, angle, p[0], p[1], f.armW, f.armS);
  // her shoulders sit closer together curled (happi-360.html shRadius); the drive's headDx carries the curled head's slide
  const shRadius = 39 * (1 - .18 * curl) * (1 + .04 * f.a);
  const [shLx, shRx] = [lay.headDx + 39 - shRadius, lay.headDx + shRadius - 39];
  const headDy = fb.neckDrop + v.sink + shotValue(shots.sink, t);

  const drive: RigDrive = {
    aL, eL, aR, eR, hasPropL: !!sc.propL, hasPropR: !!sc.propR,
    lean: leanBase, leanFlat, shift, lift, rootSx: sx * f.rootS, rootSy: sy * f.rootS,
    head, vHead: v.head, earIdle, headDy,
    gx, gy, mouth: v.mouth, bodySx: bodySx * fb.torsoSx, bodySy: bodySquash * fb.torsoSy, hs,
    tailWag: on * (2.2 + f.a) * wave(it, 1850 - 350 * f.a, ph + .35), capeSway: on * 2.5 * wave(it, 2100, ph), neckSway: on * 2.8 * wave(it, 2400, ph + .2),
    gait: clamp01(v.gait) * on, clock: it, on,
    flapIdle: on * 5 * wave(it, 1400, ph), tipIdle: on * 3.5 * wave(it, 1900, ph), skirtIdle: on * 1.1 * wave(it, 3100, ph),
    curl, air, pitch, headSq: squash, eyeSL: v.eyeSL, eyeSR: v.eyeSR,
    earRotL, earRotR, earDrop: v.earDrop, customMouth, pawFace: !!sc.pawFace,
  };
  // curled or airborne, the legs and tail leave their front-on rest: take them from the depth module at yaw 0 so both
  // modes share one set of formulas. A standing figure pays nothing for it.
  const posed = curl > 0 || air > 0;
  const body = posed ? turnOf(0, drive, age, NO_GEAR, 0) : undefined;
  const legs = body ? legMatrices(body) : undefined;
  const tail = body && curl > 0 ? tailMatrix(body) : undefined;
  const snoreS = .54 + .48 * (.5 - .5 * wave(it, extras.breath, ph));
  const eyePatchL = EYES[0].patch, eyePatchR = EYES[1].patch;
  const eyeSizeL = f.eyeS * v.eyeSL, eyeSizeR = f.eyeS * v.eyeSR;

  return {
    shadow: matrix(shift, 0, 0, fx, fy, (1 - lift / 210) * sx * f.shadowS * (1 + .65 * curl), f.shadowSy * (1 + .28 * curl)),
    root: matrix(shift, -lift, lean, fx, fy, sx * f.rootS, sy * f.rootS),
    body: matrix(lay.bodyDx, fb.torsoDrop, 0, PIVOT.body[0], PIVOT.body[1], bodySx * fb.torsoSx, bodySquash * fb.torsoSy),
    heart: matrix(0, 1.5 * f.a, 0, PIVOT.heart[0], PIVOT.heart[1], hs, hs / (1 + .06 * f.a)),
    armL: matrix(shLx, fb.shY, aL, PIVOT.shoulderL[0], PIVOT.shoulderL[1]),
    armLFront: matrix(shLx, fb.shY, aL, PIVOT.shoulderL[0], PIVOT.shoulderL[1]),
    foreL: fore(eL, PIVOT.elbowL),
    armR: matrix(shRx, fb.shY, -aR, PIVOT.shoulderR[0], PIVOT.shoulderR[1]),
    foreR: fore(-eR, PIVOT.elbowR),
    upperL: upper(PIVOT.shoulderL), upperR: upper(PIVOT.shoulderR),
    foreWrapL: matrix(0, elbowDy), foreWrapR: matrix(0, elbowDy),
    ...bm,
    legL: legs ? legs.L : bm.legL, legR: legs ? legs.R : bm.legR,
    tufts: matrix(0, -3.5 * pitch, 0, 135.5, 41.6, 1 - .15 * f.a, 1 - .15 * f.a),
    eyeL: matrix(2.8 * f.a, f.faceDrop - 7.5 * pitch, 0, eyePatchL.cx, eyePatchL.cy, eyeSizeL, eyeSizeL),
    eyeR: matrix(-2.8 * f.a, f.faceDrop - 7.5 * pitch, 0, eyePatchR.cx, eyePatchR.cy, eyeSizeR, eyeSizeR),
    padL: palm(extras.palmL), padR: palm(extras.palmR),
    tailCurl: tail ? { matrix: tail, opacity: curl > .45 ? 1 : 0 } : { matrix: matrix(0, 0), opacity: 0 },
    drive,
    head: matrix(lay.headDx, headDy, head, PIVOT.neck[0], PIVOT.neck[1], headSx, headSy),
    earL: matrix(-earDx, earDy, -ear + earRotL, PIVOT.earL[0], PIVOT.earL[1], f.earS, f.earS),
    earR: matrix(earDx, earDy, ear + earRotR, PIVOT.earR[0], PIVOT.earR[1], f.earS, f.earS),
    face: matrix(gx * .35, gy * .25),
    eyeLooks: [eyeL, eyeR],
    pupils: matrix(gx, gy),
    smileOpacity: customMouth || v.mouth > .03 ? 0 : 1,
    mouthOpenOpacity: !customMouth && v.mouth > .03 ? 1 : 0,
    mouthOpenMatrix: matrix(0, 0, 0, PIVOT.mouth[0], PIVOT.mouth[1], 1, Math.max(.01, v.mouth)),
    mouthCustomOpacity: customMouth,
    stage: matrix(0, v.stage),
    propL: placeProp(PIVOT.pawL, lean + aL + eL, propGrow, sc.propL, it, t),
    propR: placeProp(PIVOT.pawR, lean - aR - eR, propGrow, sc.propR, it, t),
    detail: {
      bob: matrix(1.2 * wave(it, 2600), (-2 * (wave(it, 1900) + 1)) / 2),
      glow: matrix(0, 0, 0, 0, 25, 1 + on * .04 * wave(it, 3200), 1 + on * .04 * wave(it, 3200)),
      flame: matrix(0, 0, 3 * wave(it, 700) * on, 0, 29, 1, 1 + on * .05 * wave(it, 1100)),
      cloth: matrix(0, 0, 4 * wave(it, 900) * on, 1, -44, 1 + .06 * wave(it, 1300, .3) * on, 1),
      drops: [drop(0), drop(1), drop(2)],
      sprout: matrix(40, 244, on * 2.5 * wave(it, 3600, .2), 0, 0, sproutGrow, sproutGrow),
      snoreBubble: matrix(135.5, 132.5, 0, 0, 0, snoreS, snoreS),
    },
  };
}

export { channelsToCloud, type CloudMatrices } from './happiCloud';
