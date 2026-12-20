// Gear art for the Wardrobe's 6 slots, in the same 0-260 coordinate space as art.ts's body paths. Split one
// file per slot (AGENTS.md's 300-line file cap) and recombined here, so every importer keeps using one path:
// `@/src/components/ui/happy-scene/gearArt` for `GEAR_ART`, `GEAR_SLOTS`, `GEAR_CROP` and `GearSlot`.
import type { ReactNode } from 'react';
import { BACK } from './back';
import { GLASSES } from './glasses';
import { HAT } from './hat';
import { NECK } from './neck';
import { OUTFIT } from './outfit';
import { SHOES } from './shoes';
import type { GearSlot } from './types';

export type { GearSlot };
export { GEAR_CROP, GEAR_SLOTS } from './types';
export { WINGS } from './back';
export { HAT_PARTS } from './hat';
export { NECK_PARTS } from './neck';
export { OUTFIT_PARTS } from './outfit';

/** `ItemId → slot renderer`, keyed per slot (architecture seam 2). */
export const GEAR_ART: Record<GearSlot, Record<string, ReactNode>> = {
  hat: HAT, glasses: GLASSES, neck: NECK, outfit: OUTFIT, back: BACK, shoes: SHOES,
};
