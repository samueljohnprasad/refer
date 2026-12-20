import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useAuth } from '@/src/context/AuthContext';
import type { Region } from './catalog';
import { initCompanion, initSettled } from './initCompanion';
import { remoteSource } from './remoteSource';
import { isInitPending, readSnapshot, writeSnapshot } from './snapshotCache';
import type { CompanionSnapshot, Phase, Result, Stage } from './source';

const UNREACHED: Result = { outcome: 'offline', snapshot: null };

const retryPendingInit = async (userId: string): Promise<void> => {
  await initSettled();
  if (await isInitPending()) await initCompanion(userId);
};

// the snapshot a call returns replaces the cache; with none, the last one stands in
const keepFresh = async (userId: string, snapshot: CompanionSnapshot | null): Promise<CompanionSnapshot | null> => {
  if (!snapshot) return readSnapshot(userId);
  await writeSnapshot(userId, snapshot);
  return snapshot;
};

async function syncSnapshot(userId: string): Promise<CompanionSnapshot | null> {
  await retryPendingInit(userId);
  const { snapshot } = await remoteSource.sync().catch(() => UNREACHED);
  return keepFresh(userId, snapshot);
}

export const SNAPSHOT_KEY = ['companion', 'snapshot'] as const;
// must not start with SNAPSHOT_KEY, or every Home focus would refetch it with the live snapshot
const CACHE_KEY = ['companion', 'snapshot-cache'] as const;

// every Home open syncs, and a pending first call runs again first. Home is a tab that stays mounted, so each time
// it comes into focus counts as an open, not only the mount. Without `sync` the query is only read, never fetched.
function useSnapshotQuery(userId: string, sync: boolean) {
  const client = useQueryClient();
  useFocusEffect(
    useCallback(() => {
      if (sync) void client.invalidateQueries({ queryKey: SNAPSHOT_KEY }, { cancelRefetch: false });
    }, [client, sync]),
  );
  return useQuery({
    queryKey: [...SNAPSHOT_KEY, userId],
    queryFn: () => syncSnapshot(userId),
    enabled: sync,
    initialData: null,
    staleTime: 0,
    refetchOnMount: 'always',
    networkMode: 'always',
    retry: false,
  });
}

// the last snapshot, read once from storage: the one thing the live query lacks on Home's first frame
const useCachedSnapshot = (userId: string) =>
  useQuery({
    queryKey: [...CACHE_KEY, userId],
    queryFn: () => readSnapshot(userId),
    staleTime: Infinity,
    networkMode: 'always',
  });

/** what the hero needs of an Adventure, as early as it is known */
export interface KnownTrip {
  phase: Phase;
  /** the Region of the next trip (story 7.10): the world she is Away in, or null once she wanders */
  nextRegion: Region | null;
  /** when an Away trip ends; the hero asks for one fresh read then */
  endsAt: string | null;
  /** worn Items, so Happi on the trail has them from her first frame */
  equipped: CompanionSnapshot['closet']['equipped'];
}

const tripOf = (s: CompanionSnapshot | null | undefined): KnownTrip | null =>
  s ? { phase: s.phase, nextRegion: s.nextRegion, endsAt: s.tripEndsAt, equipped: s.closet.equipped } : null;

export interface CompanionState {
  /** what a sync returned (the stored one when it reached nothing): null until the first sync, and when there is nothing.
   *  Never the cache read ahead of it, whose one-shot fields (`justReturnedAfterGap`, an unseen story) would fire twice */
  snapshot: CompanionSnapshot | null;
  /** Happi's stage as early as it is known: live, else cached, else null */
  knownStage: Stage | null;
  /** the Adventure's phase and what goes with it, as early as it is known: live, else cached, else null */
  knownTrip: KnownTrip | null;
  /** the cache read or the first sync is done: Happi may be drawn */
  settled: boolean;
  /** the first sync is done: a stage change after it is news, not a cold start's correction */
  synced: boolean;
}

// a cache key, never an auth check: until sign-in lands (or when it fails) the calls go unanswered and read as offline,
// so the last cached snapshot stands in. Every Companion hook that keys a cache by user id shares this one, or a stalled
// sign-in desyncs them from each other.
const GUEST_ID = 'guest';
export const useCompanionUserId = (): string => useAuth().user?.id ?? GUEST_ID;

function useCompanionState(sync: boolean): CompanionState {
  const userId = useCompanionUserId();
  const live = useSnapshotQuery(userId, sync);
  const cached = useCachedSnapshot(userId);
  const snapshot = live.data;
  return {
    snapshot,
    knownStage: snapshot?.stage ?? cached.data?.stage ?? null,
    knownTrip: tripOf(snapshot ?? cached.data),
    settled: cached.isFetched || live.isFetched,
    synced: live.isFetched,
  };
}

export const useCompanionSnapshot = (): CompanionState => useCompanionState(true);

/** the same state for a reader that must not cause a sync of its own, such as Happi remounting when the help sheet closes */
export const useCompanionStage = (): CompanionState => useCompanionState(false);
