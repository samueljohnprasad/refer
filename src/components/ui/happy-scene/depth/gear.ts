// Where each worn Item sits for a yaw, from .agents/happi.js pose() sections 5B (A, C, D, E). The art is the
// rig's one front-on art per Item, so a placement is a matrix, not the prototype's per-frame redrawn parts.
import { matrix, type Matrix } from "../pose";
import { headphones } from "./headphones";
import { layer } from "./turn";
import type { Slots, Turn } from "./types";

const FLIPS_WHEN_LEFT = ["santa", "witch"];

/** hat: nudged toward where she faces, narrowed a little side-on; a pointed hat turns its tip with her */
export function hatMatrix({ gear, s, ac, w }: Turn): Matrix {
  "worklet";
  const flip = FLIPS_WHEN_LEFT.includes(gear.hat ?? "") && s < -0.25 ? -1 : 1;
  return matrix(4 * s, 0, -w.g * 2.2 * w.bounce * s, 131, 44, (0.9 + 0.1 * ac) * flip, 1);
}

/** the pivots the hat's tip (a pom-pom, a bobble, the sprout) swings about; any other pointed hat uses the default */
const TIP_PIVOT: Record<string, number[]> = { santa: [172, 36], witch: [149, 6] };
const DEFAULT_TIP_PIVOT = [131, 32];

/** the tip of a hat swings on its own: an idle wobble plus the walk's, lifted a little on each bounce */
export function hatTipMatrix({ gear, d, w }: Turn): Matrix {
  "worklet";
  const pivot = TIP_PIVOT[gear.hat ?? ""] ?? DEFAULT_TIP_PIVOT;
  return matrix(0, -w.g * 1.5 * Math.abs(w.bounce), d.tipIdle + w.g * 8.5 * w.tipSwing, pivot[0], pivot[1], 1, 1);
}

/** neck: the collar narrows with the turn; the front part (a scarf tail, a medal) swings to her front and is gone behind her */
export function neckParts({ s, c, as, a, f, d, w, lo, whip }: Turn): Slots<"neckCollar" | "neckFront"> {
  "worklet";
  const dy = f.neckDrop - 2.2 * a;
  const sy = 1 - 0.14 * a;
  const age = 1 + 0.04 * a;
  return {
    neckCollar: { matrix: matrix(lo.headDx + 2.5 * s, dy, 0, 130, 164, (1 - 0.1 * as) * f.torsoSx, sy) },
    neckFront: layer(
      matrix(lo.headDx + 24 * age * s, dy, d.neckSway - w.g * 9.5 * w.sinW * c - w.g * 6.5 * Math.abs(w.bounce) * s - whip * 2.2, 132, 165, Math.max(0.46, 0.46 + 0.54 * Math.max(0, c)) * age, sy),
      c > -0.18,
    ),
  };
}

/** outfit: slid toward her facing (further for the directional ones) and, for overalls, narrowed; BodyRig clips it to the torso as the prototype does */
export function outfitMatrix({ gear, s, ac, a }: Turn): Matrix {
  "worklet";
  const overalls = gear.outfit === "overalls";
  const directional = overalls || gear.outfit === "tuxedo" || gear.outfit === "hoodie" || gear.outfit === "raincoat";
  const sx = overalls ? Math.max(0.55, 0.55 + 0.45 * ac) : 1.05;
  return matrix((directional ? 24 : 12) * s, (overalls ? 3.2 : 6.8) * a, 0, 130, 190, sx, 1 - 0.06 * a);
}

/** back Item: slid opposite her facing by the torso's turn and narrowed by .44 + .56 |cos| (per Item); it bobs and sways with the gait */
export function backMatrix({ gear, s, c, ac, f, d, w, lo, whip }: Turn): Matrix {
  "worklet";
  const back = gear.back;
  const drop = f.torsoDrop + 42 * (1 - f.torsoSy);
  const ageSx = f.torsoSx * (1 - 0.08 * f.a);
  const ageSy = 1 - 0.22 * f.a;
  const shell = back === "shell";
  const hop = Math.abs(w.bounce);
  if (back === "jetpack") return matrix(lo.bodyDx - 31 * f.torsoSx * s, drop - w.g * 2.6 * hop, -w.g * 4 * s, 130, 184, (0.45 + 0.55 * ac) * ageSx, ageSy);
  if (back === "wings") return matrix(lo.bodyDx - 24 * f.torsoSx * s, drop - w.g * 1.8 * hop, 0, 130, 182, (0.38 + 0.62 * ac) * ageSx, ageSy);
  if (back === "cape") {
    const capeDrop = f.torsoDrop + 67 * (1 - f.torsoSy);
    const billow = -w.g * 8 * s - d.capeSway * s + w.g * 3.5 * w.sinW * c;
    return matrix(lo.bodyDx - 22 * f.torsoSx * s - w.g * 6 * s, capeDrop, billow - whip * 1.8, 130, 160, (0.52 + 0.48 * ac) * ageSx, f.torsoSy);
  }
  const sx = ((shell ? 0.48 : 0.44) + (shell ? 0.52 : 0.56) * ac) * ageSx;
  return matrix(lo.bodyDx + (shell ? -33 : -31) * f.torsoSx * s, drop - w.g * 2.4 * hop, -w.g * 3.5 * w.bounce * s, 130, 185, sx, ageSy);
}

/** a dress or raincoat skirt swishes with the stride and a little at rest, and narrows only slightly side-on (it is not clipped to the torso) */
export function skirtMatrix({ s, c, as, d, w }: Turn): Matrix {
  "worklet";
  const swish = w.g * 4.2 * w.sinW * c + w.g * 2.5 * w.bounce * s + d.skirtIdle;
  return matrix(2 * s, 0, swish, 130, 204, 1 - 0.08 * as, 1);
}

/** wings flap about their roots: an idle flap plus twice a stride */
export function wingFlap({ d, w }: Turn): Slots<"wingL" | "wingR"> {
  "worklet";
  const flap = d.flapIdle + w.g * 12 * w.wag;
  return { wingL: { matrix: matrix(0, 0, flap, 122, 180, 1, 1) }, wingR: { matrix: matrix(0, 0, -flap, 138, 180, 1, 1) } };
}

export function gearParts(t: Turn): Slots<"hat" | "hatTip" | "outfit" | "skirt" | "wingL" | "wingR" | "neckCollar" | "neckFront" | "hpBand" | "hpCupL" | "hpCupR" | "hpInnerL" | "hpInnerR"> {
  "worklet";
  return {
    hat: { matrix: hatMatrix(t) }, hatTip: { matrix: hatTipMatrix(t) },
    outfit: { matrix: outfitMatrix(t) }, skirt: { matrix: skirtMatrix(t) },
    ...wingFlap(t), ...neckParts(t), ...headphones(t),
  };
}
