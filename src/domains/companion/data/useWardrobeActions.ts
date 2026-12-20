// Buy/sell/equip (AC9-AC11): calls the source, then replaces the cache and the live query with the Result's
// snapshot — same "a returned snapshot always replaces the cache" rule every other Companion mutation follows.
import { remoteSource } from './remoteSource';
import { useApplySnapshot } from './useApplySnapshot';
import type { DenSlot, GearSlot, ItemId, Outcome } from './source';

export interface WardrobeActions {
  buy: (itemId: ItemId) => Promise<Outcome>;
  sell: (itemId: ItemId) => Promise<Outcome>;
  /** toggles worn/not-worn in `slot` (AC10) */
  equip: (itemId: ItemId, slot: GearSlot) => Promise<Outcome>;
  buyCoat: (id: string) => Promise<Outcome>;
  wearCoat: (id: string) => Promise<Outcome>;
  pickHeart: (id: string) => Promise<Outcome>;
  buyDen: (slot: DenSlot, id: string) => Promise<Outcome>;
  useDen: (slot: DenSlot, id: string) => Promise<Outcome>;
  sellDen: (slot: DenSlot, id: string) => Promise<Outcome>;
  saveLook: (set: Partial<Record<GearSlot, ItemId>>) => Promise<Outcome>;
  wearLook: (id: string) => Promise<Outcome>;
  shuffle: () => Promise<Outcome>;
  clear: () => Promise<Outcome>;
}

export function useWardrobeActions(): WardrobeActions {
  const apply = useApplySnapshot();

  return {
    buy: (itemId) => apply(() => remoteSource.buy(itemId)),
    sell: (itemId) => apply(() => remoteSource.sell(itemId)),
    equip: (itemId, slot) => apply(() => remoteSource.equip(itemId, slot)),
    buyCoat: (id) => apply(() => remoteSource.buyCoat(id)),
    wearCoat: (id) => apply(() => remoteSource.wearCoat(id)),
    pickHeart: (id) => apply(() => remoteSource.pickHeart(id)),
    buyDen: (slot, id) => apply(() => remoteSource.buyDen(slot, id)),
    useDen: (slot, id) => apply(() => remoteSource.useDen(slot, id)),
    sellDen: (slot, id) => apply(() => remoteSource.sellDen(slot, id)),
    saveLook: (set) => apply(() => remoteSource.saveLook(set)),
    wearLook: (id) => apply(() => remoteSource.wearLook(id)),
    shuffle: () => apply(() => remoteSource.shuffle()),
    clear: () => apply(() => remoteSource.clear()),
  };
}
