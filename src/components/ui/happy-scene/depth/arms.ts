// The arms of the turn (.agents/happi.js pose() section 4 and the arm z rules of section 6): each bone projected,
// the far arm behind the body, a lifted forearm over the head and an unlifted one under the head and back Item.
import { PIVOT } from "../art";
import { matrix, type Matrix } from "../pose";
import { walkArm } from "./gait";
import { clamp01, projectArm } from "./project";
import { layer } from "./turn";
import type { Slots, Turn } from "./types";

type Side = 1 | -1;

type Swing = ReturnType<typeof walkArm>;

/** one arm's matrices: the shoulders sit closer together as she turns, the forearm is placed from its elbow */
function armOf(
  t: Turn, side: Side, sh: number, el: number, hasProp: boolean, walk: Swing,
): Record<"upper" | "wrap" | "fore" | "haloFore", Matrix> {
  "worklet";
  const { s, c, as, f, a, lo } = t;
  const shRadius = (39 - 15 * as) * (1 - 0.18 * f.lay) * (1 + 0.04 * a);
  const shoulder = side > 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
  const elbow = side > 0 ? PIVOT.elbowL : PIVOT.elbowR;
  const dx = 130 + lo.headDx - side * shRadius * c - shoulder[0];
  const k = projectArm(side, sh, el, hasProp, c, s, walk.swingZ, walk.bendZ);
  const upperRad = (k.uDeg * Math.PI) / 180;
  const reach = 22 * k.len1 * f.armS;
  const ex = shoulder[0] + dx - reach * Math.sin(upperRad);
  const ey = shoulder[1] + f.shY + reach * Math.cos(upperRad);
  return {
    upper: matrix(dx, f.shY, k.uDeg, shoulder[0], shoulder[1], f.armW, k.len1 * f.armS),
    wrap: matrix(ex - elbow[0], ey - elbow[1]),
    fore: matrix(0, 0, k.worldForeDeg, elbow[0], elbow[1], f.armW, k.len2 * f.armS),
    haloFore: matrix(0, 0, k.fDeg, elbow[0], elbow[1], 1, k.len2 / k.len1),
  };
}

export function arms(t: Turn): Slots<
  "upLB" | "upLM" | "upRB" | "upRM" | "wrapLB" | "wrapLM" | "wrapLF" | "wrapRB" | "wrapRM" | "wrapRF" | "foreL" | "foreR"
  | "haloRoot" | "haloArmL" | "haloForeL" | "haloArmR" | "haloForeR"
> {
  "worklet";
  const { s, c, f, d, lo } = t;
  // the walk swings each arm against its leg: it adds to the pose's angles and to the depth swing of the bones
  const swingL = walkArm(t, 1, d.hasPropL), swingR = walkArm(t, -1, d.hasPropR);
  const aL = d.aL + swingL.sh, eL = d.eL + swingL.el, aR = d.aR + swingR.sh, eR = d.eR + swingR.el;
  const L = armOf(t, 1, aL, eL, d.hasPropL, swingL);
  const R = armOf(t, -1, aR, eR, d.hasPropR, swingR);
  // a forearm that is held up, or carries a prop, goes over the head while she faces the viewer
  const overHead = c > -0.35;
  const liftL = overHead && (d.pawFace || d.hasPropL || eL > 50 || aL < -10);
  const liftR = overHead && (d.pawFace || d.hasPropR || eR > 50 || aR < -10 || eR < -50);
  const farUpperL = s < -0.25, farUpperR = s > 0.25, farForeL = s < -0.28, farForeR = s > 0.28;
  return {
    upLB: layer(L.upper, farUpperL), upLM: layer(L.upper, !farUpperL),
    upRB: layer(R.upper, farUpperR), upRM: layer(R.upper, !farUpperR),
    wrapLB: layer(L.wrap, farForeL), wrapLM: layer(L.wrap, !farForeL && !liftL), wrapLF: layer(L.wrap, !farForeL && liftL),
    wrapRB: layer(R.wrap, farForeR), wrapRM: layer(R.wrap, !farForeR && !liftR), wrapRF: layer(R.wrap, !farForeR && liftR),
    foreL: { matrix: L.fore }, foreR: { matrix: R.fore },
    // the near arm is outlined in the stage colour over the torso so ink never sits on ink
    haloRoot: { matrix: matrix(-lo.bodyDx / d.bodySx, -f.torsoDrop / d.bodySy, 0, PIVOT.body[0], PIVOT.body[1], 1 / d.bodySx, 1 / d.bodySy) },
    haloArmL: { matrix: L.upper, opacity: (1 - f.lay) * clamp01((s - 0.22) / 0.32) }, haloForeL: { matrix: L.haloFore },
    haloArmR: { matrix: R.upper, opacity: (1 - f.lay) * clamp01((-s - 0.22) / 0.32) }, haloForeR: { matrix: R.haloFore },
  };
}
