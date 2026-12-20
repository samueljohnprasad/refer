// Worklets that turn one yaw into the paths of one frame. The prototype's own thresholds are kept
// (.agents/happi.js: front art below |sin| .01 for the head, .015 for the torso, a hard snap at .12 for the legs),
// so the overlay against wardrobe.html lines up.
import { paths } from "../art";
import { HEAD_LEFT, HEAD_RIGHT, LEGS_SIDE, TORSO_LEFT, TORSO_RIGHT, type Outline } from "./outlines";

const FRONT_SINE = 0.01;
const TORSO_FRONT_SINE = 0.015;
const LEG_SNAP_SINE = 0.12;
// indexed by `sin yaw >= 0`
const HEAD_BY_SIDE = [HEAD_LEFT, HEAD_RIGHT];
const TORSO_BY_SIDE = [TORSO_LEFT, TORSO_RIGHT];
const FRONT_LEGS = [paths.legL, paths.legR];
// mouth control points as [dx from the muzzle centre, y] (happi.js MOUTH_PTS)
const MOUTH_POINTS = [
  [-7.53, 132.15], [-5.78, 136.0], [-3.32, 134.95], [-1.22, 134.25], [0.18, 132.5],
  [1.57, 134.6], [3.68, 134.95], [6.13, 136.0], [7.53, 132.5],
];

const round2 = (v: number): number => {
  "worklet";
  return Math.round(v * 100) / 100;
};

/** `p` 0 is the outline's front template, 1 its side-on end */
export function lerpPath(o: Outline, p: number): string {
  "worklet";
  return o.from.map((a, i) => o.lits[i] + round2(a + (o.to[i] - a) * p)).join("") + o.tail;
}

const isFront = (p: number, cYaw: number): boolean => {
  "worklet";
  return p < FRONT_SINE && cYaw >= 0;
};

/** the prototype's headMorph: front art at 0 degrees, the side outline by |sin yaw|, mirrored by its sign */
export function headPath(sYaw: number, cYaw: number): string {
  "worklet";
  const p = Math.abs(sYaw);
  return isFront(p, cYaw) ? paths.head : lerpPath(HEAD_BY_SIDE[Number(sYaw >= 0)], p);
}

/** the prototype's torsoMorph */
export function torsoPath(sYaw: number): string {
  "worklet";
  const p = Math.abs(sYaw);
  return p < TORSO_FRONT_SINE ? paths.torso : lerpPath(TORSO_BY_SIDE[Number(sYaw >= 0)], p);
}

/** the prototype's legMorph: the front leg until |sin| .12, then the side-on shape she faces with */
export function legPath(isLeft: boolean, sYaw: number): string {
  "worklet";
  const leg = isLeft ? 0 : 1;
  return Math.abs(sYaw) < LEG_SNAP_SINE ? FRONT_LEGS[leg] : LEGS_SIDE[Number(sYaw < 0)][leg];
}

/** the prototype's mouth3DPath: the smile's nine points pulled toward the muzzle and squeezed by the turn */
export function mouthPath(sYaw: number, cYaw: number, gx: number): string {
  "worklet";
  const p = Math.abs(sYaw);
  if (p < 0.015 && cYaw > 0 && Math.abs(gx) < 0.05) return paths.mouth;
  const muzzleMidX = 131.75 + (70.5 + 6.2 * p) * sYaw + gx * 0.32 * Math.max(0, cYaw);
  const sideScale = cYaw >= 0 ? 0.32 + 0.68 * cYaw : 0.32;
  const pts = MOUTH_POINTS.map(([dx, y]) => {
    const toward = dx * sYaw < 0;
    const asym = p * p * (toward ? 5.2 : -2.5) * Math.sign(dx || 1);
    return [round2(muzzleMidX + dx * sideScale + asym), round2(y + p * (toward ? 0.8 : 0.3))];
  });
  const at = (i: number): string => `${pts[i][0]} ${pts[i][1]}`;
  return `M${at(0)} Q${at(1)} ${at(2)} Q${at(3)} ${at(4)} Q${at(5)} ${at(6)} Q${at(7)} ${at(8)}`;
}
