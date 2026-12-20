// Prints the companion_catalog seed from the client catalog files (PRD bamboo-and-wardrobe-on-the-server, D4).
// Rerun after a catalog change and diff against the migration's seed block; new rows go in a new migration (AD-C15).
// Run: npx tsx scripts/companion-catalog-seed.ts
import { ACCENTS } from '../src/domains/companion/data/accentCatalog';
import { ITEMS } from '../src/domains/companion/data/catalog';
import { COATS } from '../src/domains/companion/data/coatCatalog';
import { DEN, STARTER_DEN, denKey } from '../src/domains/companion/data/denCatalog';

const q = (s: string | null) => (s === null ? 'null' : `'${s.replace(/'/g, "''")}'`);
const row = (kind: string, id: string, slot: string | null, price: number, obtain: string, minStage = 0) =>
  `  (${q(kind)}, ${q(id)}, ${q(slot)}, ${price}, ${q(obtain)}, ${minStage})`;

const rows = [
  ...ITEMS.map((i) => row('item', i.id, i.slot, i.price ?? 0, i.gift ? 'gift' : i.find ? 'find' : 'buy')),
  ...COATS.map((c) => row('coat', c.id, null, c.price, c.id === 'classic' ? 'starter' : 'buy', c.minStage)),
  ...DEN.flatMap((d) => d.options.map((o) => row('den', denKey(d.slot, o.id), d.slot, o.price, STARTER_DEN[d.slot] === o.id ? 'starter' : 'buy'))),
  ...ACCENTS.map((a) => row('heart', a.id, null, 0, 'starter')),
];

console.log(
  `insert into public.companion_catalog (kind, item_id, slot, price, obtain, min_stage) values\n${rows.join(',\n')}\non conflict (kind, item_id) do nothing;`,
);
