// Quests from the server (questsRepo). Every screen reads this one query, so the Home flag dot and the Quests view
// agree. A read may settle closed periods: those rewards are credited once and announced with one toast. The server
// adds every reward to the Bamboo ledger itself, so the Companion snapshot only needs a refetch to show it.
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/src/context/AuthContext';
import { SNAPSHOT_KEY } from '@/src/domains/companion';
import { showToast } from '@/src/lib/momentBus';
import { claimKeyOf, progressOf, targetOf, type QuestItem } from './questModel';
import { claimQuest, fetchQuests, type ClaimResult } from './questsRepo';

const QUESTS_KEY = ['quests'] as const;
const NONE: ReadonlySet<string> = new Set();

export interface QuestsState {
  items: readonly QuestItem[];
  isClaimed: (key: string) => boolean;
  /** the server re-checks and records the reward; the result carries what it paid */
  claim: (questId: string) => Promise<ClaimResult>;
  /** how many rows are finished and unclaimed: the Home flag's dot */
  claimable: number;
  status: 'pending' | 'error' | 'success';
  refetch: () => void;
}

export function useQuests(): QuestsState {
  const { user } = useAuth();
  const client = useQueryClient();

  const query = useQuery({
    queryKey: [...QUESTS_KEY, user?.id],
    queryFn: async () => {
      const payload = await fetchQuests();
      const settled = payload.settled.reduce((sum, row) => sum + row.amount, 0);
      if (settled > 0) {
        void client.invalidateQueries({ queryKey: SNAPSHOT_KEY });
        showToast(`+${settled} Bamboo from earlier quests`);
      }
      return payload;
    },
    enabled: !!user?.id,
  });

  const items = query.data?.items ?? [];
  const claimed = query.data?.claimed ?? NONE;
  const isClaimed = (key: string): boolean => claimed.has(key);
  const claimable = items.filter((q) => {
    const target = targetOf(q, isClaimed);
    return progressOf(q) >= target && !isClaimed(claimKeyOf(q, target));
  }).length;

  const claim = async (questId: string): Promise<ClaimResult> => {
    const result = await claimQuest(questId);
    if (result.outcome === 'ok') void client.invalidateQueries({ queryKey: SNAPSHOT_KEY });
    await client.invalidateQueries({ queryKey: QUESTS_KEY });
    return result;
  };

  return { items, isClaimed, claim, claimable, status: query.status, refetch: () => void query.refetch() };
}
