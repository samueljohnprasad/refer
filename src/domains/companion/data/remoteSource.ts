// The server Companion source (PRD bamboo-and-wardrobe-on-the-server): Bamboo, ownership, the closet and the daily
// picks live behind the companion_*_v1 RPCs. A buy is a purchase, then a closet patch that wears it (D3). Adventures
// are the next PRD, so their methods answer `paused`. A throw means unreachable: useApplySnapshot turns it into `offline`.
import { randomUUID } from 'expo-crypto';
import { supabase } from '@/src/network/auth/supabase';
import { itemById, priceOf } from './catalog';
import { coatById } from './coatCatalog';
import { denKey, denOption } from './denCatalog';
import { LOOKS, lookOnto, shuffled } from './lookCatalog';
import { withDefaults } from './snapshotCache';
import type { CompanionSnapshot, CompanionSource, DenSlot, ItemId, Outcome, Result } from './source';

// ponytail: closet patches are computed from the newest snapshot this device saw; the server drops anything stale
let last: CompanionSnapshot | null = null;

async function call(fn: string, args: object = {}): Promise<Result> {
  const { data, error } = await supabase.rpc(fn as any, args as any);
  if (error || !data) throw error ?? new Error(fn);
  const d = data as { outcome: Outcome; snapshot: Partial<CompanionSnapshot> };
  last = withDefaults(d.snapshot);
  return { outcome: d.outcome, snapshot: last };
}

const patch = (p: object) => call('companion_closet_save_v1', { p_patch: p });
const purchase = (kind: 'item' | 'coat' | 'den', id: string, price: number) =>
  call('companion_buy_v1', { p_kind: kind, p_item_id: id, p_expected_price: price, p_intent_id: randomUUID() });
const sale = (kind: 'item' | 'den', id: string) =>
  call('companion_sell_v1', { p_kind: kind, p_item_id: id, p_intent_id: randomUUID() });
// the purchase stands even if wearing it fails; tapping it wears it later
const thenWear = async (bought: Promise<Result>, wear: object): Promise<Result> => {
  const r = await bought;
  return r.outcome === 'ok' ? patch(wear).catch(() => r) : r;
};
const unknown = (): Promise<Result> => call('companion_sync_v1').then((r) => ({ ...r, outcome: 'unknown' as const }));
const paused = async (): Promise<Result> => ({ outcome: 'paused', snapshot: last });

const worn = () => last?.closet.equipped ?? {};
const ownedNow = () => last?.owned ?? [];
const unwear = () => Object.fromEntries(Object.keys(worn()).map((slot) => [slot, null]));

interface ServerRow { key: string; reason: string; ref: string | null; title: string | null; amount: number; at: string }

const nameOf = (ref: string): string => {
  const [kind, ...rest] = ref.split(':');
  if (kind === 'item') return itemById(rest[0] as ItemId)?.name ?? rest[0];
  if (kind === 'coat') return `${coatById(rest[0])?.name ?? rest[0]} coat`;
  return denOption(rest[0] as DenSlot, rest[1])?.name ?? ref;
};

// Adventure reasons (earn, full_energy, adventure_return) arrive with the next PRD
const eventOf = (r: ServerRow): string => {
  if (r.reason === 'gift_hatch') return 'Hatchday gift';
  if (r.reason === 'quest_reward') return `Quest: ${r.title ?? r.ref}`;
  if (r.reason === 'purchase') return `Bought ${nameOf(r.ref ?? '')}`;
  if (r.reason === 'sale') return `Sold ${nameOf(r.ref ?? '')}`;
  return 'Bamboo';
};

export const remoteSource: CompanionSource = {
  init: (tz) => call('companion_init_v1', { p_tz: tz }),
  sync: () => call('companion_sync_v1'),
  ledger: async (cursor) => {
    const { data, error } = await supabase.rpc('companion_ledger_v1' as any, { p_cursor: cursor ? Number(cursor) : null } as any);
    if (error || !data) throw error ?? new Error('companion_ledger_v1');
    const d = data as { rows: ServerRow[]; next: number | null };
    return {
      rows: d.rows.map((r) => ({ key: r.key, amount: r.amount, at: r.at, event: eventOf(r) })),
      next: d.next == null ? undefined : String(d.next),
    };
  },

  send: paused, skip: paused, arrive: paused, storySeen: paused, chargeSeen: paused, earn: paused,

  buy: (id) => {
    const item = itemById(id);
    if (!item) return unknown();
    return thenWear(purchase('item', id, priceOf(item, false, last?.dailyPicks ?? []) ?? 0), { equipped: { [item.slot]: id } });
  },
  sell: (id) => sale('item', id),
  equip: (id, slot) => patch({ equipped: { [slot]: worn()[slot] === id ? null : id } }),

  buyCoat: (id) => thenWear(purchase('coat', id, coatById(id)?.price ?? 0), { coat: id }),
  wearCoat: (id) => patch({ coat: id }),
  pickHeart: (id) => patch({ heart: id, coat: 'classic' }),

  buyDen: (slot, id) => thenWear(purchase('den', denKey(slot, id), denOption(slot, id)?.price ?? 0), { den: { [slot]: id } }),
  useDen: (slot, id) => patch({ den: { [slot]: id } }),
  sellDen: (slot, id) => sale('den', denKey(slot, id)),

  saveLook: (set) => patch({ add_look: { id: randomUUID(), name: `My Look ${(last?.closet.looks.length ?? 0) + 1}`, set } }),
  wearLook: (id) => {
    const set = (LOOKS.find((l) => l.id === id) ?? last?.closet.looks.find((l) => l.id === id))?.set;
    return set ? patch({ equipped: lookOnto(worn(), ownedNow(), set) }) : unknown();
  },
  shuffle: () => patch({ equipped: { ...unwear(), ...shuffled(ownedNow()) } }),
  clear: () => patch({ equipped: unwear() }),
};
