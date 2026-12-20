import { DEN_H, DEN_W } from './DenWall';

// Happi's box in den units, from .agents/happi-den.js (feet at y=386, 256 units tall for its 228x270 box), cropped to
// HappiStage's 'scene' viewBox (20 4 220 246): a square of `size` whose height is that 246-unit crop.
const FIGURE = { centerX: 203.53, top: 158.46, size: 233.2 } as const;
const BODY_ASPECT = 220 / 246;

/** the hero is 52% of the screen, never under 420 pt (FR-31) or over 480 pt */
export const heroHeight = (screenHeight: number): number => Math.min(480, Math.max(420, screenHeight * 0.52));

export interface Rect { left: number; top: number; width: number; height: number }

export interface DenLayout {
  width: number;
  height: number;
  /** HappiStage's square box, in hero points */
  stage: { left: number; top: number; size: number };
  /** where Happi is drawn, for touch */
  body: Rect;
}

// the scene slices the 390x460 box bottom-centre onto the hero: scale s = max(W/390, H/460)
export function denLayout(width: number, height: number): DenLayout {
  const s = Math.max(width / DEN_W, height / DEN_H);
  const size = FIGURE.size * s;
  const left = (width - DEN_W * s) / 2 + FIGURE.centerX * s - size / 2;
  const top = height - DEN_H * s + FIGURE.top * s;
  const bodyWidth = size * BODY_ASPECT;
  return {
    width,
    height,
    stage: { left, top, size },
    body: { left: left + (size - bodyWidth) / 2, top, width: bodyWidth, height: size },
  };
}
