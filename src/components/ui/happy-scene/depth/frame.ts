// One frame of the depth turn: every animated prop of a Happi turned to `yawDeg`, standing or walking, keyed by
// slot. This is .agents/happi-360.html pose() with sit at 0 (lay is the curl); the file is the thin caller, each part has its own module.
import { arms } from "./arms";
import { ears, eyePair, eyeSlots, face } from "./face";
import { gearParts } from "./gear";
import { glasses } from "./glasses";
import { tailAndBack, trunk } from "./trunk";
import { turnOf } from "./turn";
import type { DepthFrame, DepthGear, RigDrive } from "./types";

export function depthFrame(yawDeg: number, d: RigDrive, grow: number, gear: DepthGear, whip = 0): DepthFrame {
  "worklet";
  const t = turnOf(yawDeg, d, grow, gear, whip);
  const eyes = eyePair(t);
  return {
    ...trunk(t), ...tailAndBack(t), ...arms(t), ...ears(t), ...eyeSlots(eyes), ...glasses(t, eyes), ...face(t), ...gearParts(t),
  };
}
