// The halo behind Happi and the header fade for every Region (story 7.10's own contrast gate, extended to the
// Bamboo Trail in 7.11): every Region, bamboo included, now reads its halo from worlds/palettes.ts's REGION_HALO,
// ported straight from each prototype rather than approximated by mixing the day colour.
import type { Region } from '../data/catalog';
import type { TimeSlot } from '../domain/timeSlot';
import { REGION_HALO } from './worlds/palettes';

const NIGHT_TOWARD = '#161B33';
const HEADER_FADE_ALPHA = 'B3'; // 70%, hex

export interface RegionLight {
  /** the colour behind Happi, which her near arm is outlined in */
  halo: string;
  /** the fade under the header, in the header's own tone (light over a light trail, dark over the night one): full
   *  strength, still full strength, then clear */
  fade: readonly [string, string, string];
}

/** halo + header fade for any Region's world (criteria 7-8). Confirmed (node, contrast.mjs) at 4.5:1 or better for
 *  every Region/slot built so far, so none needs a boost. */
export function regionLightFor(region: Region, slot: TimeSlot): RegionLight {
  const halo = REGION_HALO[region]?.[slot] ?? REGION_HALO.bamboo[slot];
  const tone = slot === 'night' ? NIGHT_TOWARD : '#FFFFFF';
  const strong = `${tone}${HEADER_FADE_ALPHA}`;
  return { halo, fade: [strong, strong, `${tone}00`] };
}
