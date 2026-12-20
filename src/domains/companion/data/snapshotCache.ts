// Last snapshot per user (AD-C13) and the device's "hatch's first call has not landed" marker, behind one serial queue
// so a read always sees the writes before it. Clearing storage leaves valid defaults; a failed write only costs the cache.
// The marker is per device, not per user: hatch can finish before any user id exists, and it runs once per install.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACCENTS } from './accentCatalog';
import { CLASSIC } from './coatCatalog';
import { regionAt, walkRegionAt } from './regions';
import { createSerial } from './serial';
import type { CompanionSnapshot } from './source';

const DEFAULTS: CompanionSnapshot = {
  serverNow: '', bamboo: 0, owned: [], dailyPicks: [], stage: 'cub',
  phase: 'charging', energy: 0, energyGoal: 15, adventuresCompleted: 0, tripEndsAt: null, justReturnedAfterGap: false,
  find: null, region: null, nextRegion: 'bamboo', walkRegion: null, storySeen: true, chargeSeen: true, filledBy: null,
  closet: { den: {}, equipped: {}, looks: [], coat: CLASSIC.id, heart: ACCENTS[0].id, coatsOwned: [CLASSIC.id], denOwned: [] },
};
const snapshotKey = (userId: string): string => `companion:snapshot:${userId}`;
const PENDING_KEY = 'companion:init-pending';
const serial = createSerial();

// a field a later story adds is absent from older caches, so defaults fill in underneath; `region`/`nextRegion`/
// `walkRegion` are pure functions of the count, so a cache from before this story always recomputes them fresh
// rather than trusting a stale (or absent) stored value (story 7.10: "Cold open mid-trip").
export const withDefaults = (s: Partial<CompanionSnapshot>): CompanionSnapshot => {
  const completed = s.adventuresCompleted ?? DEFAULTS.adventuresCompleted;
  return {
    ...DEFAULTS,
    ...s,
    region: regionAt(completed),
    nextRegion: regionAt(completed + 1),
    walkRegion: walkRegionAt(completed),
    closet: { ...DEFAULTS.closet, ...s.closet },
  };
};
const decode = (raw: string | null): CompanionSnapshot | null => (raw ? withDefaults(JSON.parse(raw)) : null);

export const readSnapshot = (userId: string): Promise<CompanionSnapshot | null> =>
  serial(() => AsyncStorage.getItem(snapshotKey(userId)).then(decode)).catch(() => null);

/** a returned snapshot always replaces the cache */
export const writeSnapshot = (userId: string, snapshot: CompanionSnapshot): Promise<void> =>
  serial(() => AsyncStorage.setItem(snapshotKey(userId), JSON.stringify(snapshot))).catch(() => undefined);

export const isInitPending = (): Promise<boolean> =>
  serial(() => AsyncStorage.getItem(PENDING_KEY)).then((v) => v === '1').catch(() => false);

export const markInitPending = (): Promise<void> =>
  serial(() => AsyncStorage.setItem(PENDING_KEY, '1')).catch(() => undefined);

export const clearInitPending = (): Promise<void> =>
  serial(() => AsyncStorage.removeItem(PENDING_KEY)).catch(() => undefined);
