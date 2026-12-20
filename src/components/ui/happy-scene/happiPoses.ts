// ponytail: Happi acting-pose data, ported verbatim from the finalized .agents/happi.js (the single source
// of truth — already visually approved this session). aR/eR are stored pre-negated, matching happi.js; the
// sign flip happens once, at matrix-build time in happiMotionEngine.ts, not here.
import { GoalId } from '@/src/types/goal';
import type { PropKind, GroundKind } from '@/src/components/ui/happy-scene/HappiProps';

export type { PropKind, GroundKind };

export enum ActingPose {
  Rest = 'rest',
  Heavy = 'heavy',
  Listen = 'listen',
  Gentle = 'gentle',
  Relieved = 'relieved',
  Pride = 'pride',
  // Home screen poses (.agents/happi.js); breath/yaw/sit/lay fields are still dropped — this engine doesn't render them.
  Wave = 'wave',
  Welcome = 'welcome',
  Content = 'content',
  // Home's own idle, day/sunset: Content's arms with open, blinking eyes (cheek 0) instead of a held squint.
  Settled = 'settled',
  Evening = 'evening',
  Catch = 'catch',
  Cheer = 'cheer',
  Proud = 'proud',
  // Exercise poses (.agents/happi.js): each holds the exercise's own prop.
  Reframe = 'reframe',
  Abc = 'abc',
  Act = 'act',
  Ladder = 'ladder',
  // Locomotion (.agents/happi.js `walk`): held, walking in place; the Trail turns her to a profile to call it
  Walk = 'walk',
  // v12 expressive poses (.agents/happi-360.html): asymmetric eyes/brows, mouth styles, wrap props, FX, curl and air
  Analyzing = 'analyzing',
  Cheerleader = 'cheerleader',
  GentleKind = 'gentleKind',
  StraightTalk = 'straightTalk',
  Mindful = 'mindful',
  Confused = 'confused',
  SleepBall = 'sleepBall',
  JoyJump = 'joyJump',
  SurfRide = 'surfRide',
  HydrateFloat = 'hydrateFloat',
  Peekaboo = 'peekaboo',
  WinkBlep = 'winkBlep',
}

export type PoseKey = ActingPose | GoalId;

export interface PoseChannels {
  aL: number; eL: number; aR: number; eR: number;
  head: number; lean: number; shift: number; gx: number; gy: number;
  lid: number; cheek: number; mouth: number;
  sink: number; sy: number; pup: number;
  f: number;
  /** vertical lift of the whole figure + shadow (Fear Ladder stands on a step) */
  stage: number;
  /** hop height in px: the figure leaves the floor, the shadow shrinks (only `hop` poses move it) */
  lift: number;
  /** 0 standing .. 1 walking: scales every term of the stride, so easing it to 0 settles her with no jump (depth mode only) */
  gait: number;
  /** v12 independent left/right facial acting: eyelid close, pupil size offset, eye scale, brow-cutter drop (0..1) and tilt (deg) */
  lidL: number; lidR: number; pupL: number; pupR: number; eyeSL: number; eyeSR: number;
  browDropL: number; browDropR: number; browAngL: number; browAngR: number;
  /** v12 head and ear acting: pitch -1..1 (face rides up/down), ear tilt (deg), earDrop -1 swept back .. 1 drooped, headSq squash-stretch */
  pitch: number; earL: number; earR: number; earDrop: number; headSq: number;
  /** v12 body states: 0..1 airborne (lift, leg tuck, lean) and 0..1 curled sleep ball (rides the floor-loaf posture) */
  air: number; curl: number;
}

// lean/shift always resolve to 0 (no onboarding pose sets them) but stay in the channel set so the idle
// sway terms that reference them (head counter-rotation) still run, matching happi.js's generic pose system.
export const NEUTRAL: PoseChannels = {
  aL: 12, eL: 6, aR: 16, eR: -8, head: 0, lean: 0, shift: 0, gx: 0, gy: 0,
  lid: 0, cheek: 0, mouth: 0, sink: 0, sy: 1, pup: 1, f: .35, stage: 0, lift: 0, gait: 0,
  lidL: 0, lidR: 0, pupL: 0, pupR: 0, eyeSL: 1, eyeSR: 1,
  browDropL: 0, browDropR: 0, browAngL: 0, browAngR: 0,
  pitch: 0, earL: 0, earR: 0, earDrop: 0, headSq: 1, air: 0, curl: 0,
};

/** v12 whole-eye looks; a pose without one draws the normal eyes (`shockL` shocks the left eye only) */
export type EyeStyle = 'star' | 'kawaii' | 'laugh' | 'sleep' | 'shockL';
/** v12 custom mouths; a pose without one keeps the smile / open mouth */
export type MouthStyle = 'grin' | 'laugh' | 'smirk' | 'hmph' | 'uhh' | 'pucker' | 'blep';
/** v12 wrap-around props: a back layer behind her legs and a front layer over her belly */
export type WrapKind = 'surfBoard' | 'duckFloat';
export type FxKind =
  | 'zzz' | 'questions' | 'sparkles' | 'hearts' | 'rays' | 'aura' | 'confusedFx' | 'confetti' | 'windArcs' | 'bubbles' | 'peekBurst';
/** per-pose looping motion layered on the channels (happi.js `accent`) */
export type Accent = 'wave' | 'ponder' | 'cheerBounce' | 'snooze' | 'airFloat' | 'surfRock' | 'floatBob' | 'peekaboo';

/** what Happi holds in each paw and stands on; geometry lives in happy-scene/HappiProps.tsx. The rest of the scene is the
 * discrete art a pose mounts (a React state, set once per pose) so only the pose's own eyes, mouth, FX and wrap are drawn. */
export interface HappiScene {
  propL?: PropKind; propR?: PropKind; ground?: GroundKind;
  wrap?: WrapKind; fx?: FxKind; eyeStyle?: EyeStyle; mouthStyle?: MouthStyle;
  /** cheeks puffed into cloud-edge fluff (front-facing only) */
  fluff?: boolean;
  /** forearms are drawn over the head so a paw can cover the face */
  pawFace?: boolean;
  /** a brow-cutter mask is mounted over the eyes (any browDrop channel in the pose) */
  brow?: boolean;
  /** the snoring mouth (accent `snooze`) */
  snooze?: boolean;
}

/** per-pose behaviour that is not a tweened channel (happi.js `hop`, `palmL/R`, `accent`, `breath`) */
export interface PoseTraits {
  hop?: boolean; palmL?: boolean; palmR?: boolean; accent?: Accent;
  /** idle breath period in ms (default 3200) */
  breath?: number;
}

export type PoseRow = Partial<PoseChannels> & HappiScene & PoseTraits & { hold: number };

/** what the engine reads each frame from the active pose's traits */
export interface PoseExtras {
  palmL: boolean; palmR: boolean; wave: boolean;
  accent: Accent | ''; breath: number; eyeStyle: EyeStyle | '';
}
export const NO_EXTRAS: PoseExtras = { palmL: false, palmR: false, wave: false, accent: '', breath: 3200, eyeStyle: '' };
export const extrasOf = (row: PoseRow): PoseExtras => ({
  palmL: !!row.palmL, palmR: !!row.palmR, wave: row.accent === 'wave',
  accent: row.accent ?? '', breath: row.breath ?? 3200, eyeStyle: row.eyeStyle ?? '',
});

/** the discrete art one pose mounts, derived from its row */
export const sceneOf = (row: PoseRow): HappiScene => ({
  propL: row.propL, propR: row.propR, ground: row.ground,
  wrap: row.wrap, fx: row.fx, fluff: row.fluff, pawFace: row.pawFace,
  // peekaboo reveals kawaii eyes and a laugh once her paws open, so those are mounted for the whole pose (the engine fades them in)
  eyeStyle: row.accent === 'peekaboo' ? 'kawaii' : row.eyeStyle,
  mouthStyle: row.accent === 'peekaboo' ? 'laugh' : row.mouthStyle,
  snooze: row.accent === 'snooze',
  brow: (row.browDropL ?? 0) > 0 || (row.browDropR ?? 0) > 0,
});

export const POSES: Record<PoseKey, PoseRow> = {
  [ActingPose.Rest]: { aL: 12, eL: 6, aR: 16, eR: -8, head: 0, hold: 600 },
  [GoalId.Worry]: { aL: -6, eL: -78, aR: -6, eR: -78, head: 7, gx: 3.5, gy: -1.5, sink: 1, pup: .9, hold: 600 },
  [GoalId.Mood]: { aL: 2, eL: 0, aR: 2, eR: 0, head: -6, gy: 3, lid: .15, sink: 2, sy: .99, hold: 600 },
  [GoalId.Stress]: { aL: 26, eL: 34, aR: 26, eR: 34, head: -2, gx: -2.5, gy: -.5, sink: 1, sy: .95, pup: .9, hold: 600 },
  [GoalId.Self]: { aL: -8, eL: -82, aR: 6, eR: -2, head: -8, gx: -2.5, gy: 3, lid: .2, sink: 1, sy: .985, pup: .9, hold: 600 },
  [GoalId.Sleep]: { aL: 10, eL: 4, aR: -4, eR: -96, head: 8, gy: 1.5, lid: .65, sink: 3, sy: .985, hold: 600 },
  [ActingPose.Heavy]: { aL: 4, eL: 0, aR: 4, eR: 0, head: -4, gy: 2.5, lid: .25, sink: 2, sy: .97, pup: .9, hold: 600 },
  [ActingPose.Listen]: { aL: 12, eL: 6, aR: -8, eR: -92, head: -6, gx: -2, gy: 2.5, pup: 1.05, hold: 600 },
  [ActingPose.Gentle]: { aL: 34, eL: 30, aR: 34, eR: 30, head: 8, gy: .5, lid: .15, pup: 1.08, hold: 600 },
  [ActingPose.Relieved]: { aL: 24, eL: 20, aR: 24, eR: 20, head: -2, gx: 3, gy: -3, cheek: .6, sy: 1.01, hold: 1600 },
  [ActingPose.Pride]: { aL: -4, eL: -70, aR: 16, eR: -8, head: 5, cheek: .6, sy: 1.02, hold: 1300 },

  [ActingPose.Wave]: { aL: 50, eL: 125, head: 3, gx: 1, palmL: true, accent: 'wave', hold: 1150 },
  [ActingPose.Welcome]: { aL: 62, eL: 34, aR: 58, eR: 26, head: -3, cheek: .7, mouth: .6, palmL: true, palmR: true, hop: true, hold: 1300 },
  [ActingPose.Content]: { aL: -32, eL: -38, aR: -30, eR: -40, head: 5, cheek: 1, gy: -1, hold: 1200 },
  [ActingPose.Settled]: { aL: -32, eL: -38, aR: -30, eR: -40, head: 5, gy: -1, hold: 1200 },
  [ActingPose.Evening]: { aL: 30, eL: 20, aR: 12, eR: -6, head: 4, gx: -3.5, gy: 3, lid: .38, propL: 'lantern', hold: 1400 },
  [ActingPose.Catch]: { aL: 46, eL: 90, head: 5, gx: -3, gy: -1.5, propL: 'jar', hold: 1250 },
  [ActingPose.Reframe]: { aL: 50, eL: 92, aR: 22, eR: -10, head: 6, gx: -3.5, gy: -2, cheek: .3, propL: 'frame', hold: 1250 },
  [ActingPose.Abc]: { aL: 60, eL: 82, head: 4, gx: -2.5, gy: -1, propL: 'lens', hold: 1250 },
  [ActingPose.Act]: { aL: 48, eL: 42, head: 7, gx: -4, gy: 3, lean: -2, propL: 'can', ground: 'sprout', hold: 1100 },
  [ActingPose.Ladder]: { aL: 82, eL: 92, aR: 22, eR: -12, head: -3, gx: 1.5, gy: -1.5, cheek: .4, stage: -18, propL: 'flag', ground: 'step', hold: 1300 },
  [ActingPose.Cheer]: { aL: 58, eL: -24, aR: 60, eR: -26, head: -2, cheek: 1, mouth: 1, palmL: true, palmR: true, hop: true, hold: 1100 },
  [ActingPose.Proud]: { aL: 18, eL: 4, aR: -50, eR: 24, head: 7, cheek: 1, gy: -1, hold: 1300 },

  [ActingPose.Walk]: { aL: 14, eL: 18, aR: 14, eR: 18, head: 2, cheek: .2, gait: 1, hold: 380 },

  // v12 expressive poses, ported verbatim from .agents/happi-360.html POSES (aR/eR pre-negated like every row above)
  [ActingPose.Analyzing]: {
    browDropL: .56, browAngL: 15, gx: 2.8, gy: -2.2, mouthStyle: 'hmph', aL: 14, eL: 8, aR: -30, eR: -102, pawFace: true,
    head: 6, earL: -7, fx: 'questions', accent: 'ponder', hold: 780,
  },
  [ActingPose.Cheerleader]: {
    eyeStyle: 'star', mouthStyle: 'grin', aL: -24, eL: -88, aR: -24, eR: -88, pawFace: true, hop: true,
    head: -3, fx: 'sparkles', accent: 'cheerBounce', hold: 880,
  },
  [ActingPose.GentleKind]: {
    eyeStyle: 'kawaii', fluff: true, aL: -20, eL: -76, aR: 14, eR: 6, palmL: true, head: 7, earL: -5, earR: 5, fx: 'hearts', hold: 820,
  },
  [ActingPose.StraightTalk]: {
    browDropL: .48, browDropR: .48, browAngL: 22, browAngR: -22, mouthStyle: 'smirk', aL: 34, eL: -72, aR: 34, eR: -72,
    head: -4, fx: 'rays', hold: 760,
  },
  [ActingPose.Mindful]: {
    earDrop: .9, lid: .42, cheek: .28, aL: -22, eL: -64, aR: -22, eR: -64, breath: 4800, fx: 'aura', hold: 1100,
  },
  [ActingPose.Confused]: {
    eyeStyle: 'shockL', eyeSL: 1.16, eyeSR: .88, browDropR: .58, browAngR: -16, lidR: .34, pupL: -.54, mouthStyle: 'uhh',
    head: -11, earDrop: .68, aL: 22, eL: 12, aR: 18, eR: -10, fx: 'confusedFx', hold: 740,
  },
  [ActingPose.SleepBall]: {
    curl: 1, eyeStyle: 'sleep', head: -14, lid: 1, aL: -24, eL: -68, aR: -24, eR: -68, breath: 5400, ground: 'napMat',
    fx: 'zzz', accent: 'snooze', hold: 1200,
  },
  [ActingPose.JoyJump]: {
    air: 1, mouthStyle: 'laugh', aL: 132, eL: 16, aR: -20, eR: -76, palmL: true, head: -7, cheek: .25, fx: 'confetti',
    accent: 'airFloat', hold: 820,
  },
  [ActingPose.SurfRide]: {
    browDropL: .42, browDropR: .42, browAngL: 20, browAngR: -20, mouthStyle: 'smirk', earDrop: -.72, aL: 62, eL: 18,
    aR: -22, eR: -62, lean: -8, head: 6, wrap: 'surfBoard', fx: 'windArcs', accent: 'surfRock', hold: 840,
  },
  [ActingPose.HydrateFloat]: {
    mouthStyle: 'pucker', cheek: .72, aL: -18, eL: -58, aR: -18, eR: -58, wrap: 'duckFloat', fx: 'bubbles', accent: 'floatBob', hold: 960,
  },
  [ActingPose.Peekaboo]: { pawFace: true, accent: 'peekaboo', fx: 'peekBurst', hold: 620 },
  [ActingPose.WinkBlep]: {
    lidL: 1, lidR: 0, mouthStyle: 'blep', head: 9, aL: 48, eL: 112, palmL: true, earL: -8, fx: 'sparkles', hold: 760,
  },
};
