// Den decoration (AC10-AC13): one option list per Slot, ported verbatim from .agents/happi-den.js/happi-closet.js.
// `denKey` is the shared slot+id composite key (an option id like 'lavender' is reused across `wall` and `rug`),
// imported by both remoteSource.ts and the UI so there is exactly one formatter.
import { SELL_BACK_RATE } from './catalog';
import type { DenSlot } from './source';

export interface DenOption {
  id: string;
  name: string;
  price: number;
}

export interface DenSlotCatalog {
  slot: DenSlot;
  label: string;
  options: readonly DenOption[];
}

const O = (id: string, name: string, price: number): DenOption => ({ id, name, price });

export const DEN: readonly DenSlotCatalog[] = [
  { slot: 'wall', label: 'Wall', options: [O('sage', 'Sage', 0), O('cream', 'Cream', 80), O('lavender', 'Lavender', 80), O('peach', 'Peach', 80)] },
  { slot: 'left', label: 'Left', options: [O('monstera', 'Monstera', 0), O('lamp', 'Floor Lamp', 120), O('catbamboo', 'Cat Bamboo', 160)] },
  { slot: 'right', label: 'Right', options: [O('armchair', 'Armchair', 0), O('desk', 'Tea Desk', 240), O('fireplace', 'Fireplace', 400)] },
  { slot: 'rug', label: 'Rug', options: [O('lavender', 'Lavender', 0), O('sageoval', 'Sage Oval', 80), O('tatami', 'Tatami', 160)] },
  { slot: 'lights', label: 'Lights', options: [O('', 'None', 0), O('fairy', 'Fairy Lights', 120)] },
];

const BY_SLOT: Readonly<Record<DenSlot, DenSlotCatalog>> = Object.fromEntries(DEN.map((d) => [d.slot, d])) as Record<DenSlot, DenSlotCatalog>;
export const denSlotCatalog = (slot: DenSlot): DenSlotCatalog => BY_SLOT[slot];
export const denOption = (slot: DenSlot, id: string): DenOption | undefined => denSlotCatalog(slot).options.find((o) => o.id === id);

export const denKey = (slot: DenSlot, id: string): string => `${slot}:${id}`;

// pre-existing discrepancy (not fixed here): `lights: 'fairy'` is a starter despite its 120 catalog price, unlike
// .agents/happi-den.js's own DEN_DEFAULT ('' for lights) — "never sellable" keys off starter membership, not price.
export const STARTER_DEN: Record<DenSlot, string> = { wall: 'sage', left: 'monstera', right: 'armchair', rug: 'lavender', lights: 'fairy' };
export const isStarterDen = (slot: DenSlot, id: string): boolean => STARTER_DEN[slot] === id;

/** half of list price, rounded down; 0 for a starter piece, which is never sellable (AC11). */
export const denSellPrice = (slot: DenSlot, id: string): number => {
  const option = denOption(slot, id);
  return option && option.price && !isStarterDen(slot, id) ? Math.floor(option.price * SELL_BACK_RATE) : 0;
};
