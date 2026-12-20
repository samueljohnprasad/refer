import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/src/context/AuthContext';
import { forgetRecall, readRecallExclusions } from '../../data/prefs';
import { readRecall, type RecallCandidate } from '../../data/recall.repo';
import { TRAP_KEYS, type TrapChoice } from '../../domain/trap';

export interface Recall extends RecallCandidate { dateLabel: string }

// AD-20: the person's own earlier fair thought for the picked trap. Only the ten named traps recall: a "Not sure"
// match would be an unrelated sentence. Read once per sitting (never stale, dropped on leaving), so Forget stays
// forgotten until the next sitting and a failed read simply means no chip.
export function useRecall(trap: TrapChoice | null, active: boolean, sittingId: string): { recall: Recall | null; forget: () => void } {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const queryKey = ['recall', user?.id, trap];

  const { data } = useQuery({
    queryKey,
    queryFn: async () => readRecall(user!.id, trap!, new Set([...(await readRecallExclusions()), sittingId])),
    enabled: active && !!user?.id && trap !== null && (TRAP_KEYS as readonly string[]).includes(trap),
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  });

  const recall = useMemo(
    () => data ? { ...data, dateLabel: new Date(`${data.day}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long' }) } : null,
    [data, locale],
  );

  const forget = () => {
    if (!data) return;
    void forgetRecall(data.id);
    queryClient.setQueryData(queryKey, null);
  };

  return { recall, forget };
}
