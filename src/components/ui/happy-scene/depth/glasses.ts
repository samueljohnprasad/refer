// Glasses for a yaw (.agents/happi.js pose() section 5B-B). The art is cut at the lens edges into a left piece, a
// centre piece (the bridge, the middle of a mask) and a right piece: each lens rides its own eye, and the centre
// piece is stretched between the two lens edges so nothing tears. A far-side lens fades with its eye.
import { matrix, type Matrix } from "../pose";
import type { Eye } from "./face";
import { layer } from "./turn";
import type { Slots, Turn } from "./types";

/** art x of the left lens's inner edge and the right lens's inner edge (the bridge runs between them) */
const LEFT_EDGE = 118;
const RIGHT_EDGE = 146;
/** art x of the monocle's ring: it is drawn at the right eye */
const MONOCLE_X = 165;

const lensMatrix = (e: Eye, { f }: Turn): Matrix => {
  "worklet";
  return matrix(e.dx, f.faceDrop, 0, e.patch.cx, e.patch.cy, e.sx, 1);
};

/** the monocle sits on the right eye, or on the left one when only that eye shows; its chain stays on the outer side */
const monocleMatrix = (l: Eye, r: Eye, t: Turn): Matrix => {
  "worklet";
  if (r.p.visible) return lensMatrix(r, t);
  const m = lensMatrix(l, t);
  return [-m[0], 0, 0, 1, m[0] * (2 * MONOCLE_X + l.patch.cx - r.patch.cx) + m[4], m[5] + l.patch.cy - r.patch.cy];
};

export function glasses(t: Turn, [l, r]: [Eye, Eye]): Slots<"glassesL" | "glassesC" | "glassesR" | "strap"> {
  "worklet";
  const mL = lensMatrix(l, t), mR = lensMatrix(r, t);
  const k = (mR[0] * RIGHT_EDGE + mR[4] - (mL[0] * LEFT_EDGE + mL[4])) / (RIGHT_EDGE - LEFT_EDGE);
  const centre: Matrix = [k, 0, 0, 1, mL[0] * LEFT_EDGE + mL[4] - k * LEFT_EDGE, t.f.faceDrop];
  const monocle = t.gear.glasses === "monocle";
  return {
    glassesL: layer(mL, l.p.visible),
    glassesC: layer(centre, l.p.visible && r.p.visible),
    glassesR: monocle ? layer(monocleMatrix(l, r, t), r.p.visible || l.p.visible) : layer(mR, r.p.visible),
    // the sleep mask's strap goes round the head whichever way she faces
    strap: { matrix: matrix(0, t.f.faceDrop) },
  };
}
