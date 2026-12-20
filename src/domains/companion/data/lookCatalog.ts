// Wardrobe Looks (AC1-AC5): 6 presets ported verbatim from .agents/happi-closet.js's `LOOKS`, plus the two pure
// rules every source shares (wear a Look, Shuffle). No source imports on purpose: the server source reuses them.
import type { GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import { itemById } from './catalog';
import type { ItemId } from './source';

export interface Look {
  id: string;
  name: string;
  set: Partial<Record<GearSlot, ItemId>>;
}

const L = (id: string, name: string, set: Partial<Record<GearSlot, string>>): Look =>
  ({ id, name, set: set as Partial<Record<GearSlot, ItemId>> });

export const LOOKS: readonly Look[] = [
  L('xmas', 'Xmas', { hat: 'santa', neck: 'xmasScarf', outfit: 'sweater', glasses: 'blush', shoes: 'slippers' }),
  L('explorer', 'Explorer', { hat: 'sproutHat', neck: 'bandana', outfit: 'overalls', glasses: 'roundSpecs', back: 'backpack', shoes: 'sneakers' }),
  L('fairy', 'Fairy', { hat: 'crown', neck: 'pearls', outfit: 'dress', glasses: 'heartShades', back: 'wings', shoes: 'slippers' }),
  L('puddle', 'Puddle', { hat: 'frogHat', outfit: 'raincoat', glasses: 'blush', back: 'shell', shoes: 'rainboots' }),
  L('astro', 'Astro', { hat: 'headphones', neck: 'medal', outfit: 'hoodie', glasses: 'starShades', back: 'jetpack', shoes: 'sneakers' }),
  L('mage', 'Mage', { hat: 'witch', neck: 'pearls', outfit: 'tuxedo', glasses: 'monocle', back: 'cape', shoes: 'slippers' }),
];

export const MAX_MY_LOOKS = 3;

type Worn = Partial<Record<GearSlot, ItemId>>;

/** AC2: a Slot the Look names becomes its piece only when Owned; every other Slot stays exactly as it was */
export const lookOnto = (equipped: Worn, owned: readonly ItemId[], set: Worn): Worn => ({
  ...equipped,
  ...Object.fromEntries(Object.entries(set).filter(([, id]) => id && owned.includes(id))),
});

/** AC4: each Slot to a random Owned Item in it, or empty (one extra blank in each draw) */
export function shuffled(owned: readonly ItemId[]): Worn {
  const bySlot = new Map<GearSlot, ItemId[]>();
  for (const id of owned) {
    const item = itemById(id);
    if (item) bySlot.set(item.slot, [...(bySlot.get(item.slot) ?? []), id]);
  }
  const equipped: Worn = {};
  for (const [slot, ids] of bySlot) {
    const pick = [...ids, undefined][Math.floor(Math.random() * (ids.length + 1))];
    if (pick) equipped[slot] = pick;
  }
  return equipped;
}
