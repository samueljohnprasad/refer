// AD-20: the one recall read. It returns the person's newest earlier fair thought for a trap and owns the
// moods lookup that keeps a Low or Not-okay day's sentence from resurfacing. A failed read throws.
import { supabase } from '@/src/network/auth/supabase';
import { bandForDay } from '../domain/mood';
import { entryRung, localDay } from '../domain/practice';
import type { TrapChoice } from '../domain/trap';
import { readMoodRows } from './moodBand.repo';

export interface RecallCandidate { id: string; text: string; trap: TrapChoice; day: string } // day = selected_date

// a ceiling: when every one of them is excluded or from a low day, no chip shows
const CANDIDATE_LIMIT = 20;

interface RecallRow { id: string; selected_date: string; response: { balancedThought?: string } | null }

const localDate = (ymd: string, dayOffset: number): Date => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d + dayOffset);
};

export async function readRecall(userId: string, trap: TrapChoice, excluded: ReadonlySet<string>): Promise<RecallCandidate | null> {
  const { data, error } = await supabase
    .from('exercise_entries' as any)
    .select('id,selected_date,response')
    .eq('user_id', userId)
    .eq('exercise_type', 'thought_catcher')
    .eq('status', 'completed')
    .eq('response->>trap', trap)
    .neq('response->>balancedThought', '') // catch-only rows must not use up the limit; null and empty both drop out
    .order('selected_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(CANDIDATE_LIMIT);
  if (error) throw error;

  const candidates = ((data as unknown as RecallRow[]) ?? [])
    .filter((r) => !excluded.has(r.id) && entryRung({ exercise_type: 'thought_catcher', status: 'completed', response: r.response }) === 3)
    .map((r) => ({ id: r.id, text: r.response!.balancedThought!.trim(), trap, day: localDay(r.selected_date) })); // rung 3 means the text exists
  if (candidates.length === 0) return null;

  // newest first, so the ends are the window; a day either side because mood timestamps are UTC
  const moods = await readMoodRows(userId, localDate(candidates[candidates.length - 1].day, -1), localDate(candidates[0].day, 2));
  return candidates.find((c) => {
    const band = bandForDay(moods, c.day);
    return band !== 'low' && band !== 'notOkay';
  }) ?? null;
}
