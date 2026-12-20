import type { BodyFactors } from "../happiExpress";
import type { Gait } from "./gait";

type AnyProps = Record<string, unknown>;

/** the live pose channels a depth frame reads, taken from the same moment as the yaw-0 matrices (happiMotionEngine) */
export interface RigDrive {
  aL: number; eL: number; aR: number; eR: number;
  hasPropL: boolean; hasPropR: boolean;
  lean: number; shift: number; lift: number; rootSx: number; rootSy: number;
  head: number; vHead: number; earIdle: number; headDy: number;
  gx: number; gy: number; mouth: number;
  bodySx: number; bodySy: number; hs: number;
  tailWag: number; capeSway: number; neckSway: number;
  /** 0 standing .. 1 walking (0 under Reduce Motion) and the clock the stride runs on, in ms */
  gait: number; clock: number;
  /** 1 while motion is on, 0 under Reduce Motion (the FX overlays hold still frames then) */
  on: number;
  /** idle sway of the wing flap, the hat tip and the dress skirt */
  flapIdle: number; tipIdle: number; skirtIdle: number;
  /** v12: the part of the lean that does not turn with her (air, surf rock); 0..1 curl and air; head pitch -1..1 and squash; per-eye scale */
  leanFlat: number; curl: number; air: number; pitch: number; headSq: number; eyeSL: number; eyeSR: number;
  /** v12 ear acting beyond the head sway: each ear's extra tilt (pose, droop, flick) and the droop itself (-1 swept back .. 1 drooped) */
  earRotL: number; earRotR: number; earDrop: number;
  /** 1 when a custom mouth, the snore or peekaboo's laugh replaces the smile and the open mouth */
  customMouth: number;
  /** the pose draws her forearms over the head (a paw on her face) */
  pawFace: boolean;
}

/** the worn Items whose placement depends on which Item it is */
export interface DepthGear { hat?: string; glasses?: string; outfit?: string; back?: string }

export const DEPTH_SLOTS = [
  "shadow", "root", "head", "body", "headD", "torsoD", "legLo", "legUp", "legLoD", "legUpD", "shoeLoL", "shoeLoR", "shoeUpL", "shoeUpR", "belly", "heart",
  "tailBehind", "tailFront", "tailCurl", "backBehind", "backBetween", "backFront", "wingL", "wingR",
  "upLB", "upLM", "upRB", "upRM", "wrapLB", "wrapLM", "wrapLF", "wrapRB", "wrapRM", "wrapRF", "foreL", "foreR",
  "haloRoot", "haloArmL", "haloForeL", "haloArmR", "haloForeR",
  "earLB", "earLF", "earRB", "earRF", "tufts", "eyeL", "eyeR", "pupils",
  "nose", "mouthWrap", "smile", "mouthOpen", "mouthCustom", "fluff", "hat", "hatTip", "glassesL", "glassesC", "glassesR", "strap",
  "neckCollar", "neckFront", "outfit", "skirt", "hpBand", "hpCupL", "hpCupR", "hpInnerL", "hpInnerR",
] as const;
export type DepthSlot = (typeof DEPTH_SLOTS)[number];
export type DepthFrame = Record<DepthSlot, AnyProps>;
/** what one part of the figure contributes to a frame */
export type Slots<K extends DepthSlot> = Pick<DepthFrame, K>;

/** one yaw, resolved once for every part: sin and cos, the growth factors and the live pose channels */
export interface Turn {
  rad: number;
  s: number; c: number; as: number; ac: number;
  /** the growth factors with the curled posture folded in */
  f: BodyFactors; a: number;
  /** where the curled head and body sit sideways for this yaw */
  lo: { headDx: number; bodyDx: number; spineX: number };
  /** the spin-whip spring: how far the turn has flung her ears, tuft, tail and scarf, in degrees */
  whip: number;
  /** the head's tilt, eased by how far she is turned from the viewer, plus the walk's head bob */
  headTilt: number;
  w: Gait;
  d: RigDrive;
  gear: DepthGear;
}
