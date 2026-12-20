// Quests on the server (AD-C19, PRD quests-and-daily-streak): `quests_v1` settles closed days and weeks, then returns
// today's quests with progress computed from practice_completions; `claim_quest_v1` re-checks and records once.
import type { SymbolViewProps } from 'expo-symbols';
import { supabase } from '@/src/network/auth/supabase';
import type { QuestItem, QuestSection } from './questModel';

export interface RewardRow {
  key: string;
  amount: number;
}

export interface QuestsPayload {
  items: QuestItem[];
  /** keys in claimKeyOf's shape: `quest_id`, or `quest_id:<step>` for a weekly star */
  claimed: ReadonlySet<string>;
  /** rewards this read credited for closed periods */
  settled: RewardRow[];
}

export interface ClaimResult {
  outcome: 'ok' | 'already' | 'not_met' | 'unknown' | 'offline' | 'paused';
  amount: number;
  credited: RewardRow[];
  dailiesDone: boolean;
  dailiesTotal: number;
}

interface QuestRow {
  quest_id: string;
  kind: QuestSection;
  title: string;
  hint: string | null;
  symbol: string;
  tile: string;
  stars: number[];
  reward: number;
  period_key: string;
  value: number;
  claimed_stars: number[];
}

const toItem = (r: QuestRow): QuestItem => ({
  key: r.quest_id,
  section: r.kind,
  symbol: r.symbol as SymbolViewProps['name'],
  tile: r.tile,
  title: r.title,
  n: r.value,
  target: r.stars[r.stars.length - 1],
  reward: r.reward,
  hint: r.hint ?? undefined,
  days: r.kind === 'weekly' ? r.value : undefined,
});

const claimedKeysOf = (r: QuestRow): string[] =>
  r.claimed_stars.map((star) => (r.kind === 'weekly' ? `${r.quest_id}:${r.stars[star - 1]}` : r.quest_id));

export async function fetchQuests(): Promise<QuestsPayload> {
  const { data, error } = await supabase.rpc('quests_v1' as any);
  if (error) throw error;
  const payload = data as unknown as { quests: QuestRow[]; settled: RewardRow[] };
  return {
    items: payload.quests.map(toItem),
    claimed: new Set(payload.quests.flatMap(claimedKeysOf)),
    settled: payload.settled,
  };
}

export async function claimQuest(questId: string): Promise<ClaimResult> {
  const { data, error } = await supabase.rpc('claim_quest_v1' as any, { p_quest_id: questId } as any);
  // ponytail: any transport or server error reads as offline ("Reconnect to claim"); nothing was recorded either way
  if (error || !data) return { outcome: 'offline', amount: 0, credited: [], dailiesDone: false, dailiesTotal: 0 };
  const d = data as unknown as {
    outcome: ClaimResult['outcome'];
    amount?: number;
    credited?: RewardRow[];
    dailies_done?: boolean;
    dailies_total?: number;
  };
  return {
    outcome: d.outcome,
    amount: d.amount ?? 0,
    credited: d.credited ?? [],
    dailiesDone: !!d.dailies_done,
    dailiesTotal: d.dailies_total ?? 0,
  };
}
