// The Quests view model (AD-C19). Rows come from the server's `quests_v1` (questsRepo.ts); these helpers only decide
// which star a weekly row shows next and the claimed-key each card asks about.
import type { SymbolViewProps } from 'expo-symbols';

export type QuestSection = 'daily' | 'weekly' | 'special';

export interface QuestItem {
  /** the server's quest_id */
  key: string;
  section: QuestSection;
  /** SF Symbol drawn white on the tile */
  symbol: SymbolViewProps['name'];
  tile: string;
  title: string;
  /** daily and special: progress toward `target`; weekly rows use `days` and the 2 / 4 / 6 steps instead */
  n: number;
  target: number;
  reward: number;
  hint?: string;
  days?: number;
}

/** weekly milestone steps, in days this week */
export const STEPS = [2, 4, 6] as const;

/** a weekly row shows its next reachable step: the first reached and unclaimed one, else the first not yet reached (home.html `next || top`) */
export function targetOf(q: QuestItem, isClaimed: (key: string) => boolean): number {
  if (q.section !== 'weekly') return q.target;
  const days = q.days ?? 0;
  return STEPS.find((s) => days >= s && !isClaimed(`${q.key}:${s}`)) ?? STEPS.find((s) => days < s) ?? 6;
}

export const claimKeyOf = (q: QuestItem, target: number): string => (q.section === 'weekly' ? `${q.key}:${target}` : q.key);
export const progressOf = (q: QuestItem): number => (q.section === 'weekly' ? q.days ?? 0 : q.n);
