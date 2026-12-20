// Cozy Headphones are redrawn every frame in the prototype (.agents/happi.js pose() 5B A): the cups orbit the head with
// her yaw, the band spans them, and a cup turned away is gone. Same maths, here as animated ellipse and path props.
import type { Slots, Turn } from "./types";

const bandPath = (left: number, right: number): string => {
  "worklet";
  return `M${left.toFixed(1)} 98 C${left.toFixed(1)} 28 ${right.toFixed(1)} 28 ${right.toFixed(1)} 98`;
};

export function headphones({ s, c, as, f }: Turn): Slots<"hpBand" | "hpCupL" | "hpCupR" | "hpInnerL" | "hpInnerR"> {
  "worklet";
  const lx = 131 - 78 * c - 4 * s;
  const rx = 131 + 78 * c - 4 * s;
  const cupW = 10 + 7 * as;
  const cy = 108 + f.faceDrop * 0.55;
  const span = Math.max(8, Math.abs(rx - lx) * 0.5);
  const mid = (lx + rx) * 0.5;
  const left = s >= -0.55 ? 1 : 0;
  const right = s <= 0.55 ? 1 : 0;
  return {
    hpBand: { d: bandPath(mid - span, mid + span) },
    hpCupL: { cx: lx, cy, rx: cupW, opacity: left },
    hpCupR: { cx: rx, cy, rx: cupW, opacity: right },
    hpInnerL: { cx: lx, cy, rx: cupW * 0.55, opacity: left },
    hpInnerR: { cx: rx, cy, rx: cupW * 0.55, opacity: right },
  };
}
