// Which Region holds which step (AD-C9): every chapter is 10 Adventures long, Sakura Summit through Cloud Harbor
// following the Bamboo Trail, then Wander revisits them from step 71 (ported from .agents/happi-closet.js's
// CHAPTERS/revisit(), :60-184). The one pure lookup every screen reads a Region through, never a count of its own:
// `region`/`nextRegion`/`walkRegion` on the snapshot (data/source.ts) all derive from the functions below.
import { REGION_NAME, type Region } from './catalog';
import type { ItemId } from './source';
import { WANDER } from './wanderStories';

export interface RegionDef {
  id: Region;
  name: string;
  from: number;
  to: number;
  /** step -> the Item this Region's Return Story grants there (Notes' Find table) */
  finds: Readonly<Partial<Record<number, ItemId>>>;
}

const finds = (f: Record<number, string>): RegionDef['finds'] => f as RegionDef['finds'];

export const REGIONS: readonly RegionDef[] = [
  { id: 'bamboo', name: REGION_NAME.bamboo, from: 1, to: 10, finds: finds({ 1: 'frogHat', 5: 'backpack', 10: 'medal' }) },
  { id: 'sakura', name: REGION_NAME.sakura, from: 11, to: 20, finds: finds({ 13: 'lei', 16: 'wings', 20: 'crown' }) },
  { id: 'aurora', name: REGION_NAME.aurora, from: 21, to: 30, finds: finds({ 23: 'beanie', 26: 'xmasScarf', 30: 'sweater' }) },
  { id: 'coastal', name: REGION_NAME.coastal, from: 31, to: 40, finds: finds({ 33: 'starShades', 36: 'guitar', 40: 'shell' }) },
  { id: 'desert', name: REGION_NAME.desert, from: 41, to: 50, finds: finds({ 43: 'bandana', 46: 'witch', 50: 'cape' }) },
  { id: 'meadow', name: REGION_NAME.meadow, from: 51, to: 60, finds: finds({ 53: 'rainboots', 56: 'sproutHat', 60: 'pearls' }) },
  { id: 'cloud', name: REGION_NAME.cloud, from: 61, to: 70, finds: finds({ 63: 'headphones', 66: 'jetpack', 70: 'heartShades' }) },
];

const LAST = REGIONS[REGIONS.length - 1];

export const regionDef = (region: Region): RegionDef => REGIONS.find((r) => r.id === region) ?? REGIONS[0];

/** the Region holding this step (1-70), or null outside every chapter (step 0, or past 70: Wander). */
export const regionAt = (step: number): Region | null => REGIONS.find((r) => step >= r.from && step <= r.to)?.id ?? null;

/** the Region right after this one in chapter order, or null after the last (Wander opens nothing to shop). */
export function regionAfter(region: Region): Region | null {
  const i = REGIONS.findIndex((r) => r.id === region);
  return i >= 0 && i + 1 < REGIONS.length ? REGIONS[i + 1].id : null;
}

/** the Find scheduled at this step, across every Region, or null for every other step (AD-C9). */
export const findFor = (step: number): ItemId | null => {
  const region = REGIONS.find((r) => step >= r.from && step <= r.to);
  return region?.finds[step] ?? null;
};

/** past the last Region (step 71+) each Adventure revisits one Find's place in turn: the seven Regions, then each
 *  Region's three Finds, one at a time (ported verbatim from happi-closet.js's `revisit()`, :181-184). The cycle is
 *  7 Regions * 3 Finds = 21 steps long, so step 92 repeats step 71's. */
export function wanderPlace(step: number): { region: Region; find: ItemId; lines: readonly [string, string] } {
  const n = step - 1 - LAST.to;
  const cycle = REGIONS.length;
  const region = REGIONS[((n % cycle) + cycle) % cycle];
  const regionFinds = Object.values(region.finds) as ItemId[];
  const find = regionFinds[((Math.floor(n / cycle) % regionFinds.length) + regionFinds.length) % regionFinds.length];
  return { region: region.id, find, lines: WANDER[find] };
}

/** the world the Return Story walks for the step just completed: that step's Region, or the revisited Region from
 *  step 71; null at step 0 (nothing has completed yet). */
export function walkRegionAt(step: number): Region | null {
  if (step <= 0) return null;
  return regionAt(step) ?? wanderPlace(step).region;
}

/** the Return Story's Find headline per Item (happi-closet.js REGIONS[*].foundLine) */
export const FOUND_LINE: Readonly<Record<string, string>> = {
  frogHat: 'Found a Froggy Bucket Hat!', backpack: 'Found an Explorer Backpack!', medal: 'Found a Gold Medal!',
  lei: 'Found a Blossom Lei!', wings: 'Found Fairy Wings!', crown: 'Found a Crown!',
  beanie: 'Found a Cosy Beanie!', xmasScarf: 'Found a Nordic Scarf!', sweater: 'Found a Cosy Sweater!',
  starShades: 'Found Star Shades!', guitar: 'Found a Ukulele!', shell: 'Found a Shell!',
  bandana: 'Found a Bandana!', witch: 'Found a Wizard Hat!', cape: 'Found a Star Cape!',
  rainboots: 'Found Rainboots!', sproutHat: 'Found a Sprout Hat!', pearls: 'Found Pearls!',
  headphones: 'Found Cozy Headphones!', jetpack: 'Found a Jetpack!', heartShades: 'Found Heart Shades!',
};
