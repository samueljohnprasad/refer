// The trunk of the turn: where the whole figure stands, bounces and leans, and how its torso, legs, belly, tail and
// back Item are drawn and layered, standing, walking, curled or airborne (.agents/happi-360.html pose() sections 1-3 and the z sort).
import { PIVOT } from "../art";
import { matrix, type Matrix } from "../pose";
import { backMatrix } from "./gear";
import { walkLegs, walkRoot } from "./gait";
import { headPath, legPath, torsoPath } from "./morph";
import { layer } from "./turn";
import type { Slots, Turn } from "./types";

/** how far the curl is in before her legs and tail come forward of the body (the prototype's z sort flips at .45) */
export const CURL_FRONT = 0.45;

/**
 * both legs: stepping, tucked in under her when curled (they slide to the side opposite her head and pitch back) or kicked
 * up when airborne. `lowerIsL` says which leg the z sort draws first this frame.
 */
export function legMatrices(t: Turn): { L: Matrix; R: Matrix; lowerIsL: boolean } {
  "worklet";
  const { c, ac, f, a, d, lo } = t;
  const legs = walkLegs(t);
  const { lay } = f, { air } = d;
  const legLift = 0.72 + 0.28 * (1 - a);
  const layShift = -72 * lo.spineX * lay;
  const layPitch = 76 * lo.spineX * lay;
  const baseDx = 18.5 * (1 - c) * (1 - 0.65 * lay);
  const dy = f.hipDrop + (12 - 4 * a) * lay;
  return {
    L: matrix(baseDx + legs.dxL + layShift + 12 * lay + 4 * air + f.legIn * ac, dy - legs.liftL * legLift - 11 * air, legs.pitchL + layPitch + 34 * air, 111.5, 214, f.legSx, f.legSy * (legs.scaleL - 0.14 * air)),
    R: matrix(-baseDx + legs.dxR + layShift - 10 * lay - 2 * air - f.legIn * ac, dy - legs.liftR * legLift - 3.5 * lay + 3 * air, legs.pitchR + layPitch * 0.88 - 26 * air, 148.5, 214, f.legSx, f.legSy * legs.scaleR),
    // the legs are drawn lower one first (the prototype's z sort): each node takes whichever leg is lower or upper this frame
    lowerIsL: legs.zL <= legs.zR,
  };
}

/** the pom-pom tail: swings opposite her facing, wags twice a stride, rides the curled body and is flung by the spin */
export function tailMatrix(t: Turn): Matrix {
  "worklet";
  const { s, c, f, a, d, w, lo, whip } = t;
  const { lay } = f;
  const tailAgeS = 1 - 0.1 * a;
  const wag = w.g * (5.5 + 2.0 * a) * w.wag;
  const dx = (1 - lay) * (-34.5 * f.torsoSx * s + w.g * 3.2 * w.sinW * c) + lay * (lo.bodyDx - 44 * lo.spineX);
  return matrix(
    dx + d.tailWag * (1 - 0.5 * lay) + whip * 0.65, f.torsoDrop + 14 * (1 - f.torsoSy) - 2 * lay - Math.abs(wag) * 0.25, wag * 1.4 + whip * 1.2, 130, 213,
    (0.86 + 0.14 * Math.max(0, -c)) * tailAgeS, tailAgeS,
  );
}

export function trunk(t: Turn): Slots<
  "shadow" | "root" | "head" | "body" | "headD" | "torsoD" | "legLo" | "legUp" | "legLoD" | "legUpD"
  | "shoeLoL" | "shoeLoR" | "shoeUpL" | "shoeUpR" | "belly" | "heart"
> {
  "worklet";
  const { s, c, f, a, d, w, headTilt, lo } = t;
  const { lay } = f;
  const walk = walkRoot(t), legs = legMatrices(t);
  // the walk's squash is applied to the root only: widths follow heights by the same -.6 power the body uses
  const rootSx = d.rootSx * Math.pow(walk.squash, -0.6);
  const lift = d.lift + walk.lift;
  // belly: slides to her front and narrows; behind her it fades out. The heart narrows with the turn and hides curled
  const backSlide = c < 0 ? -24 * c * Math.sign(s || 1) : 0;
  const bellySx = Math.max(0.4, c > 0 ? 0.4 + 0.6 * c : 0.4 * (1 + c / 0.32)) * (1 + 0.05 * a);
  const shadowSx = (1 - lift / 210) * (rootSx / f.rootS) * f.shadowS * (1 + w.g * 0.06 * Math.abs(w.sinW) * t.as) * (1 + 0.65 * lay);
  return {
    shadow: { matrix: matrix(d.shift + walk.shift, 0, 0, PIVOT.floor[0], PIVOT.floor[1], shadowSx, f.shadowSy * (1 + 0.28 * lay)) },
    root: { matrix: matrix(d.shift + walk.shift, -lift, (d.lean * c + walk.lean + d.leanFlat) * (1 - lay), PIVOT.floor[0], PIVOT.floor[1], rootSx, d.rootSy * walk.squash) },
    head: { matrix: matrix(lo.headDx, d.headDy, headTilt, PIVOT.neck[0], PIVOT.neck[1], f.headSx / Math.pow(d.headSq, 0.45), f.headSy * d.headSq) },
    body: { matrix: matrix(lo.bodyDx, f.torsoDrop, 0, PIVOT.body[0], PIVOT.body[1], d.bodySx, d.bodySy) },
    headD: { d: headPath(s, c) },
    torsoD: { d: torsoPath(s) },
    legLo: { matrix: legs.lowerIsL ? legs.L : legs.R }, legUp: { matrix: legs.lowerIsL ? legs.R : legs.L },
    legLoD: { d: legPath(legs.lowerIsL, s) }, legUpD: { d: legPath(!legs.lowerIsL, s) },
    // each node carries both shoes of the art and shows the one that belongs to the leg it holds
    shoeLoL: { opacity: legs.lowerIsL ? 1 : 0 }, shoeLoR: { opacity: legs.lowerIsL ? 0 : 1 },
    shoeUpL: { opacity: legs.lowerIsL ? 0 : 1 }, shoeUpR: { opacity: legs.lowerIsL ? 1 : 0 },
    belly: layer(matrix(36.5 * s + backSlide + w.g * 1.4 * w.sinW * c, -2.5 * a, 0, 130, 204, bellySx, 1 + 0.08 * a), c > -0.32),
    heart: layer(matrix(0, 1.5 * a, 0, PIVOT.heart[0], PIVOT.heart[1], d.hs * Math.max(0.08, c), d.hs / (1 + 0.06 * a)), c > 0.05 && lay < 0.35),
  };
}

/**
 * tail: swings to the side opposite her facing and shows from the side and the back; curled it shows at every angle,
 * over her legs; the back Item sits behind her or, facing away, in front
 */
export function tailAndBack(t: Turn): Slots<"tailBehind" | "tailFront" | "tailCurl" | "backBehind" | "backBetween" | "backFront"> {
  "worklet";
  const { c, f } = t;
  const tail = tailMatrix(t);
  const curled = f.lay > CURL_FRONT;
  const back = backMatrix(t);
  const behindBody = c >= -0.15;
  // behind her it sits at -.48, over the legs (-.70 mean) except when a stepping leg is lifted past it: then it is drawn between them
  const legs = walkLegs(t);
  const legPastBack = Math.max(legs.zL, legs.zR) > -0.48;
  return {
    tailBehind: layer(tail, c >= 0 && c < 0.55 && !curled),
    tailCurl: layer(tail, c >= 0 && curled),
    tailFront: layer(tail, c < 0),
    backBehind: layer(back, behindBody && !legPastBack),
    backBetween: layer(back, behindBody && legPastBack),
    backFront: layer(back, !behindBody),
  };
}
