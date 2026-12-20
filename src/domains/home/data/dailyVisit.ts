// The gentle daily streak, kept on the server (`record_visit_v1`): one visit per day key, consecutive days counted
// there, so it survives a reinstall or a new phone. A missed day quietly starts a fresh run at 1, never "lost" or
// "broken" (docs/prd-cbt-exercises-v2.md:373), and there is no repair.
import { supabase } from '@/src/network/auth/supabase';

export interface Visit {
  streak: number;
  /** Sunday-first, this week: was the app opened that day */
  week: boolean[];
  /** 0 = Sunday */
  today: number;
  /** a gap ended the last run; the copy welcomes back instead of counting */
  restarted: boolean;
  milestone: boolean;
  /** no visit was recorded before today */
  first: boolean;
}

interface VisitRow {
  first_today: boolean;
  first_ever: boolean;
  streak: number;
  today_index: number;
  week: boolean[];
  restarted: boolean;
  milestone: boolean;
}

/** records today's visit; null when today was already recorded, or signed out or offline (no screen then) */
export async function recordVisit(): Promise<Visit | null> {
  const { data, error } = await supabase.rpc('record_visit_v1' as any);
  if (error || !data) return null;
  const v = data as unknown as VisitRow;
  if (!v.first_today) return null;
  return { streak: v.streak, week: v.week, today: v.today_index, restarted: v.restarted, milestone: v.milestone, first: v.first_ever };
}
