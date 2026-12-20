// The port every Companion story reads and writes through (architecture seam 1). Later stories add the other
// methods; the shapes below are the subset built so far and match the architecture contract.
import type { GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import type { EarnKind, Phase } from './adventureJobs';
import type { Region } from './catalog';

export type { EarnKind, Phase };

export type { GearSlot };
export type DenSlot = 'wall' | 'left' | 'right' | 'rug' | 'lights';
export type ItemId = string & { readonly __item: unique symbol };
/** Happi's growth stage (AD-C21 seam 1); gates Coats. Seeded 'cub', not mutated by this story. */
export type Stage = 'cub' | 'little' | 'young' | 'grown';

export type Outcome =
  | 'ok' | 'already' | 'key_conflict' | 'paused' | 'offline' | 'too_early' | 'not_sent' | 'not_away'
  | 'price_changed' | 'poor' | 'owned' | 'not_owned' | 'unknown' | 'retired' | 'not_buyable'
  | 'not_sellable' | 'worn' | 'locked' | 'not_met' | 'capped';

export interface SavedLook {
  id: string;
  name: string;
  set: Partial<Record<GearSlot, ItemId>>;
}

export interface CompanionSnapshot {
  serverNow: string;
  bamboo: number;
  owned: ItemId[];
  /** today's 4 discounted Items (story 2, AC12) for this person's day: the server stores them per person per day key */
  dailyPicks: ItemId[];
  /** server only: what each sellable owned Item or Den key sells for (half of the price paid); absent from a cache that predates it */
  sellsFor?: Record<string, number>;
  stage: Stage;
  /** Energy -> Adventure state (story 7.4), derived from timestamps, never stored as a second truth (AD-C5) */
  phase: Phase;
  energy: number;
  energyGoal: number;
  adventuresCompleted: number;
  tripEndsAt: string | null;
  /** the Trail Find granted at the last arrive(), or null on a no-find step (story 7.5, AD-C25) */
  find: ItemId | null;
  /** the Region of the step just completed (arrive()'s step); null at 0 and from step 71 (Wander, story 7.10) */
  region: Region | null;
  /** the Region of the next trip (adventuresCompleted + 1); null once every Region is done (Wander, from step 70) */
  nextRegion: Region | null;
  /** the world the Return Story walks: `region`, or the revisited Region from step 71 (story 7.10) */
  walkRegion: Region | null;
  /** false until the Return Story for the last arrive() has been watched or skipped; gates its auto-open */
  storySeen: boolean;
  /** false from the fill until chargeSeen() is called (it stays false through Away); gates Ready's full-energy moment's auto-open (reward moments) */
  chargeSeen: boolean;
  /** the practice whose earn filled Energy last; null before any fill */
  filledBy: EarnKind | null;
  /** one-shot: true only on the sync that first notices a 3+ day gap since the app was last opened */
  justReturnedAfterGap: boolean;
  closet: {
    den: Partial<Record<DenSlot, string>>;
    equipped: Partial<Record<GearSlot, ItemId>>;
    /** up to 3 (AC3); preset Looks (lookCatalog.ts) are not stored here */
    looks: SavedLook[];
    /** worn Coat id; 'classic' is always owned */
    coat: string;
    /** worn Heart id (free on the Classic coat) */
    heart: string;
    coatsOwned: string[];
    /** owned Den option ids, composite `${slot}:${id}` keys (denCatalog.ts's `denKey`) */
    denOwned: string[];
  };
}

export interface LedgerRow {
  /** one key per row, so a repeated call can never add a second row */
  key: string;
  event: string;
  amount: number;
  at: string;
}

/** `snapshot` is null only for `offline`: no server was reached, so there is nothing new to cache. */
export interface Result {
  outcome: Outcome;
  snapshot: CompanionSnapshot | null;
  remainingMs?: number;
}

export interface CompanionSource {
  /** pays the hatch gift and pins the time zone; hatch's final step calls it (FR-25) */
  init(tz: string): Promise<Result>;
  sync(): Promise<Result>;
  /** newest first (FR-23); rejects when the source cannot be reached */
  ledger(cursor?: string): Promise<{ rows: LedgerRow[]; next?: string }>;

  /** Ready -> Away: starts the 30-minute trip (AC: `not_met` when not Ready) */
  send(): Promise<Result>;
  /** Away -> Back right away: used by SOS, same effect as the prototype's "Skip ahead" (AC: `not_met` when not Away) */
  skip(): Promise<Result>;
  /** Back -> Returned: pays the return and advances `adventuresCompleted`/stage (AC: `not_met` when not Back) */
  arrive(): Promise<Result>;
  /** the Return Story has been watched or skipped; no-op (`already`) once already true (AD-C25) */
  storySeen(): Promise<Result>;
  /** Ready's full-energy moment has been watched or dismissed; no-op (`already`) once seen */
  chargeSeen(): Promise<Result>;
  /** Energy while Charging, Bamboo (capped) once Returned; `not_met`/`capped` otherwise. `quiet` never changes pay (AD-C10); a quiet fill (crisis-match) also stores the charge moment as already seen (`chargeSeen: true`) */
  earn(kind: EarnKind, quiet: boolean): Promise<Result>;
  /** charges the current price (full, or today's pick discount) and equips the Item in its Slot (AC9) */
  buy(itemId: ItemId): Promise<Result>;
  /** credits half of what was paid, rounded down; refuses a worn, gifted or Find Item (AC11) */
  sell(itemId: ItemId): Promise<Result>;
  /** toggles worn/not-worn in `slot`: equips when not already the Slot's Item, unequips when it is (AC10) */
  equip(itemId: ItemId, slot: GearSlot): Promise<Result>;

  /** charges the Coat's price (locked Coats are refused), owns and wears it (AC7) */
  buyCoat(id: string): Promise<Result>;
  /** switches to an already-owned Coat, free (AC9) */
  wearCoat(id: string): Promise<Result>;
  /** free; also resets the worn Coat to Classic (AC6) */
  pickHeart(id: string): Promise<Result>;
  /** charges the Den option's price, owns and shows it in its Slot (AC10) */
  buyDen(slot: DenSlot, id: string): Promise<Result>;
  /** switches to an already-owned Den option, free (AC10) */
  useDen(slot: DenSlot, id: string): Promise<Result>;
  /** refuses a starter or in-use option; credits half its price, rounded down (AC11-AC13) */
  sellDen(slot: DenSlot, id: string): Promise<Result>;
  /** saves the given set as a new My Look; outcome 'capped' once 3 are saved (AC3) */
  saveLook(set: Partial<Record<GearSlot, ItemId>>): Promise<Result>;
  /** merges a preset or My Look onto the worn set: Slots it does not name, or names but doesn't own, are left as they were (AC2) */
  wearLook(id: string): Promise<Result>;
  /** each Slot independently to a random Owned Item in it, or empty (AC4) */
  shuffle(): Promise<Result>;
  /** unequips every Slot; owned Items are unaffected (AC5) */
  clear(): Promise<Result>;
}
