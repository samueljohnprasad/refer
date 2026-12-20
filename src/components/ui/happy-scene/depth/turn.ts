import { babyFactors } from "../baby";
import { layOffsets, withBody } from "../happiExpress";
import type { Matrix } from "../pose";
import { gaitOf } from "./gait";
import type { DepthGear, RigDrive, Turn } from "./types";

type AnyProps = Record<string, unknown>;

export function turnOf(yawDeg: number, d: RigDrive, grow: number, gear: DepthGear, whip = 0): Turn {
  "worklet";
  const rad = (yawDeg * Math.PI) / 180;
  const s = Math.sin(rad), c = Math.cos(rad), ac = Math.abs(c);
  const as = Math.abs(s);
  const f = withBody(babyFactors(grow), d.curl);
  // the head's pitch rides the whole face (eyes, nose, mouth, glasses) down or up with her
  f.faceDrop -= 7.5 * d.pitch;
  const lo = layOffsets(rad, d.curl, d.curl);
  const w = gaitOf(d.gait, d.clock);
  const headWalkBob = w.g * (2.2 * w.bob * as - 2.6 * w.sinW * c) * (1 + 0.15 * f.a);
  return { rad, s, c, as, ac, f, a: f.a, lo, whip, headTilt: d.head * (0.35 + 0.65 * ac) + headWalkBob + whip * 0.25, w, d, gear };
}

/** the same matrix on a part that is shown only in one of its layers */
export const layer = (m: Matrix, visible: boolean): AnyProps => {
  "worklet";
  return { matrix: m, opacity: visible ? 1 : 0 };
};
