// Whole-coat Colour presets (AC7-AC9, AC15): Classic + 7, ported verbatim from .agents/happi-closet.js's
// `COATS` — hex values already measured against the PRD's contrast ratios; not re-derived.
import type { Stage } from './source';

export interface Coat {
  id: string;
  name: string;
  patch: string;
  fur: string;
  heart: string;
  price: number;
  minStage: 0 | 1;
  
}

export const CLASSIC: Coat = { id: 'classic', name: 'Classic', patch: '#252525', fur: '#FFFFFF', heart: '#D3CDEB', price: 0, minStage: 0 };
const COAT = (id: string, name: string, patch: string, fur: string, heart: string, minStage: 0 | 1): Coat =>
  ({ id, name, patch, fur, heart, price: 150, minStage });

export const COATS: readonly Coat[] = [
  CLASSIC,
  COAT('matcha', 'Matcha', '#4A6B4E', '#F4F9F1', '#CFE3C8', 0),
  COAT('cocoa', 'Cocoa', '#5C4033', '#FAF0E6', '#E8B4B8', 0),
  COAT('sakura', 'Sakura', '#8E4A64', '#FFF7FA', '#FFB7C5', 0),
  COAT('taro', 'Taro', '#594F7A', '#F7F5FC', '#C9BFE8', 1),
  COAT('sunbear', 'Sunbear', '#3B322C', '#FFF8DC', '#F5B942', 1),
  COAT('snowpuff', 'Snowpuff', '#7B93AB', '#FFFFFF', '#BEE3F8', 1),
  COAT('redpanda', 'Red Panda', '#B84A39', '#FFF3E6', '#F6C453', 1),
];

const BY_ID: Readonly<Record<string, Coat>> = Object.fromEntries(COATS.map((c) => [c.id, c]));
export const coatById = (id: string): Coat | undefined => BY_ID[id];

const STAGE_ORDER: readonly Stage[] = ['cub', 'little', 'young', 'grown'];
/** shared with the Energy card's "Back from the Trail" summary, so the stage name never drifts in two places. */
export const STAGE_NAME: Record<Stage, string> = { cub: 'Cub', little: 'Little panda', young: 'Young panda', grown: 'Grown panda' };

/** AC7-AC8: a Coat at or below the current stage is buyable; above it, it's shown locked, never buyable. */
export const coatUnlocked = (coat: Coat, stage: Stage): boolean => STAGE_ORDER.indexOf(stage) >= coat.minStage;

/** "At Little panda" — AC8's label for a not-yet-reached Coat; never a padlock/unlock/countdown wording. */
export const coatLockLabel = (coat: Coat): string => `At ${STAGE_NAME[STAGE_ORDER[coat.minStage]]}`;
