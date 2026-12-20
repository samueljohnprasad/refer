// What the user finished today on this device, reported the moment it happens (the rewardChipBus pattern: neutral, no domain
// imports). Home unions it with what the server knows, so a tick never waits on a round trip, a refetch or a queued write.
// A key is an exercise type, or 'journal' / 'calm' for the built-in Today tasks. In memory only: the server is the record.
import { useSyncExternalStore } from 'react';
import { formateDate_y_m_d } from '@/src/utils/date';

interface Ledger { day: string; keys: ReadonlySet<string> }

const NONE: ReadonlySet<string> = new Set();
let ledger: Ledger = { day: '', keys: NONE };
const listeners = new Set<() => void>();

export function markDoneToday(key: string): void {
  const day = formateDate_y_m_d(new Date());
  if (ledger.day === day && ledger.keys.has(key)) return;
  ledger = { day, keys: new Set([...(ledger.day === day ? ledger.keys : NONE), key]) };
  listeners.forEach((fn) => fn());
}

const subscribe = (fn: () => void): (() => void) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};

/** the keys finished on `day` (a local YYYY-MM-DD); a ledger from an earlier day reads as empty */
export function useDoneToday(day: string): ReadonlySet<string> {
  const l = useSyncExternalStore(subscribe, () => ledger);
  return l.day === day ? l.keys : NONE;
}
