// The "returned snapshot always replaces the cache" wrapper every Companion mutation hook shares (extracted
// from useWardrobeActions.ts; useAdventureActions.ts uses it verbatim too — genuinely shared, not speculative).
import { useQueryClient } from '@tanstack/react-query';
import { writeSnapshot } from './snapshotCache';
import { SNAPSHOT_KEY, useCompanionUserId } from './useCompanionSnapshot';
import type { CompanionSnapshot, Outcome } from './source';

export type Apply = (call: () => Promise<{ outcome: Outcome; snapshot: CompanionSnapshot | null }>) => Promise<Outcome>;

export function useApplySnapshot(): Apply {
  const userId = useCompanionUserId();
  const client = useQueryClient();

  return async (call) => {
    const { outcome, snapshot } = await call().catch((): { outcome: Outcome; snapshot: null } => ({ outcome: 'offline', snapshot: null }));
    if (snapshot) {
      await writeSnapshot(userId, snapshot);
      client.setQueryData([...SNAPSHOT_KEY, userId], snapshot);
    }
    return outcome;
  };
}
