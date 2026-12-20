// The Wardrobe's catalog: 35 Items ported verbatim from .agents/happi-closet.js's `ITEMS` (id, slot, name,
// price, find flag, gift flag). Pure data + pure functions, so the pricing math is testable anywhere.
// No RN imports on purpose. The server keeps its own copy of this catalog (companion_catalog) and owns the daily picks.
import type { GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import type { ItemId } from './source';

export type FindRegion = 'bamboo' | 'sakura';
/** every world Happi ever visits, in chapter order (AD-C9); .agents/happi-closet.js's REGIONS ids. */
export type Region = 'bamboo' | 'sakura' | 'aurora' | 'coastal' | 'desert' | 'meadow' | 'cloud';
export const REGION_NAME: Record<Region, string> = {
  bamboo: 'Bamboo Trail', sakura: 'Sakura Summit', aurora: 'Aurora Fjord', coastal: 'Cliff Coast',
  desert: 'Starlight Dunes', meadow: 'Mushroom Glen', cloud: 'Cloud Harbor',
};
/** the next trip's destination: its Region's name, or 'somewhere new' past Cloud Harbor (Wander). */
export const destination = (nextRegion: Region | null): string => (nextRegion ? `the ${REGION_NAME[nextRegion]}` : 'somewhere new');
/** Ready's "Today: ..." preview, one step further removed than Away's "Exploring ..." (home.html's `where()`). */
export const readyPreview = (nextRegion: Region | null): string => (nextRegion ? `somewhere on ${destination(nextRegion)}` : 'somewhere new');

export interface CatalogItem {
  id: ItemId;
  slot: GearSlot;
  name: string;
  /** list price in Bamboo; null when never buyable (gift or Find-only) */
  price: number | null;
  /** granted by a Return Story on this region's trail; never buyable or sellable */
  find?: FindRegion;
  /** granted once at hatch; never buyable or sellable */
  gift?: boolean;
}

const I = (slot: GearSlot, id: string, name: string, price: number | null, extra: Partial<CatalogItem> = {}): CatalogItem =>
  ({ id: id as ItemId, slot, name, price, ...extra });

export const ITEMS: readonly CatalogItem[] = [
  I('hat', 'beanie', 'Beanie', 80, { gift: true }), I('hat', 'sproutHat', 'Sprout Hat', 100), I('hat', 'headphones', 'Cozy Headphones', 140),
  I('hat', 'chef', 'Chef Hat', 140), I('hat', 'witch', 'Wizard Hat', 160), I('hat', 'santa', 'Santa Hat', 160),
  I('hat', 'frogHat', 'Froggy Bucket Hat', null, { find: 'bamboo' }), I('hat', 'crown', 'Crown', null, { find: 'sakura' }),
  I('glasses', 'blush', 'Rosy Blush', 60), I('glasses', 'roundSpecs', 'Round Specs', 90), I('glasses', 'sleepMask', 'Sleep Mask', 90),
  I('glasses', 'monocle', 'Monocle', 120), I('glasses', 'starShades', 'Star Shades', 140), I('glasses', 'heartShades', 'Heart Shades', 140),
  I('neck', 'bandana', 'Bandana', 60), I('neck', 'bowtie', 'Bowtie', 80), I('neck', 'xmasScarf', 'Xmas Scarf', 100), I('neck', 'pearls', 'Pearls', 160),
  I('neck', 'lei', 'Blossom Lei', null, { find: 'sakura' }), I('neck', 'medal', 'Gold Medal', null, { find: 'bamboo' }),
  I('outfit', 'sweater', 'Sweater', 120), I('outfit', 'hoodie', 'Hoodie', 140), I('outfit', 'overalls', 'Overalls', 140),
  I('outfit', 'raincoat', 'Raincoat', 160), I('outfit', 'dress', 'Flare Dress', 200), I('outfit', 'tuxedo', 'Dapper Tux', 240),
  I('back', 'shell', 'Shell', 160), I('back', 'guitar', 'Ukulele', 180), I('back', 'cape', 'Star Cape', 220), I('back', 'jetpack', 'Jetpack', 300),
  I('back', 'backpack', 'Explorer Backpack', null, { find: 'bamboo' }), I('back', 'wings', 'Fairy Wings', null, { find: 'sakura' }),
  I('shoes', 'slippers', 'Slippers', 60), I('shoes', 'sneakers', 'Sneakers', 80), I('shoes', 'rainboots', 'Rainboots', 100),
];

export const BY_ID: Readonly<Record<string, CatalogItem>> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
export const itemById = (id: ItemId): CatalogItem | undefined => BY_ID[id];

export const DAILY_PICK_DISCOUNT = 0.2;
export const SELL_BACK_RATE = 0.5;

/** the price a person pays right now: full price, or the daily-pick discount while unowned (AC12). */
export function priceOf(item: CatalogItem, owned: boolean, picks: readonly ItemId[]): number | null {
  if (item.price == null) return null;
  if (!owned && picks.includes(item.id)) return Math.round(item.price * (1 - DAILY_PICK_DISCOUNT));
  return item.price;
}

/** half of list price, rounded down; 0 for gifts and Finds, which can never be sold (AC11). */
export const sellPrice = (item: CatalogItem): number =>
  item.price && !item.gift && !item.find ? Math.floor(item.price * SELL_BACK_RATE) : 0;
