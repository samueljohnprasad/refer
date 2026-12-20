import { WORLD_H, WORLD_W } from './WorldScene';

// Happi's box on the trail, from .agents/happi-den.js placeHappi: the world slices the 390x460 box bottom-centre onto
// its host (scale s = max(W/390, H/460)), and her box is 233 points tall, grown with s but never past 1.3 so she stays
// a figure on a tablet. Her feet stand on the path at world (148, 410).
const FEET = { x: 148, y: 410 } as const;
const BOX = 233;
const SCALE_CAP = 1.3;
const FEET_AT = 0.976; // her feet sit at this fraction of the box's height (denLayout's 386 within 158.46 + 233.2)

/** HappiStage's square box, in points from the host's top-left */
export interface TrailLayout { left: number; top: number; size: number }

export function trailLayout(width: number, height: number): TrailLayout {
  const s = Math.max(width / WORLD_W, height / WORLD_H);
  const size = BOX * Math.min(s, SCALE_CAP);
  return {
    size,
    left: (width - WORLD_W * s) / 2 + FEET.x * s - size / 2,
    top: height - WORLD_H * s + FEET.y * s - FEET_AT * size,
  };
}
