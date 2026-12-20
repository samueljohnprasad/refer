// Send/skip/arrive/earn: calls the source, then replaces the cache and the live query with the Result's
// snapshot, same wrapper useWardrobeActions.ts shares via useApplySnapshot. send/skip/arrive also schedule
// or cancel the one Adventure notification (R17, AD-C14), reading the snapshot apply() just cached.
import { useQueryClient } from '@tanstack/react-query';
import { cancelArrival, scheduleArrival } from './adventureNotifications';
import { remoteSource } from './remoteSource';
import { useApplySnapshot } from './useApplySnapshot';
import { SNAPSHOT_KEY, useCompanionUserId } from './useCompanionSnapshot';
import type { CompanionSnapshot, EarnKind, Outcome } from './source';

export interface AdventureActions {
  send: () => Promise<Outcome>;
  skip: () => Promise<Outcome>;
  arrive: () => Promise<Outcome>;
  earn: (kind: EarnKind, quiet: boolean) => Promise<Outcome>;
  storySeen: () => Promise<Outcome>;
  chargeSeen: () => Promise<Outcome>;
}

export function useAdventureActions(): AdventureActions {
  const apply = useApplySnapshot();
  const client = useQueryClient();
  const userId = useCompanionUserId();
  const cachedSnapshot = (): CompanionSnapshot | undefined => client.getQueryData([...SNAPSHOT_KEY, userId]);

  return {
    send: async () => {
      const outcome = await apply(() => remoteSource.send());
      const tripEndsAt = cachedSnapshot()?.tripEndsAt;
      if (outcome === 'ok' && tripEndsAt) await scheduleArrival(tripEndsAt);
      return outcome;
    },
    skip: async () => {
      const outcome = await apply(() => remoteSource.skip());
      await cancelArrival();
      return outcome;
    },
    arrive: async () => {
      const outcome = await apply(() => remoteSource.arrive());
      await cancelArrival();
      return outcome;
    },
    earn: (kind, quiet) => apply(() => remoteSource.earn(kind, quiet)),
    storySeen: () => apply(() => remoteSource.storySeen()),
    chargeSeen: () => apply(() => remoteSource.chargeSeen()),
  };
}
