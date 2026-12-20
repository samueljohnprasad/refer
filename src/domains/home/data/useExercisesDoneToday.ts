// Exercise types with a completed entry dated today. Keyed under 'exercise_entry_status', which useExerciseMutation already
// invalidates after every save (exercise flows and Thought Catcher), so a finished exercise ticks its Today row on return.
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/src/context/AuthContext';
import { supabase } from '@/src/network/auth/supabase';
import { countsAsPractice, localDay } from '@/src/domains/exercises/domain/practice';
import { localYmd, useToday } from './useToday';

const NONE: ReadonlySet<string> = new Set();

interface EntryRow { exercise_type: string; status: string; selected_date: string | null }

export function useExercisesDoneToday(): ReadonlySet<string> {
  const { user } = useAuth();
  const userId = user?.id;
  const day = useToday();
  const { data } = useQuery({
    queryKey: ['exercise_entry_status', 'today', userId, day],
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async (): Promise<ReadonlySet<string>> => {
      // selected_date is a plain day or a UTC timestamp; fetch from yesterday so a timestamp that is "today" locally but
      // "yesterday" in UTC is not missed, then keep only rows whose local day is today
      const [y, m, d] = day.split('-').map(Number);
      const since = localYmd(new Date(y, m - 1, d - 1));
      const { data: rows, error } = await supabase
        .from('exercise_entries' as never)
        .select('exercise_type, status, selected_date')
        .eq('user_id', userId!)
        .gte('selected_date', since);
      if (error) throw error;
      return new Set(
        ((rows ?? []) as EntryRow[])
          .filter((r) => countsAsPractice(r) && !!r.selected_date && localDay(r.selected_date) === day)
          .map((r) => r.exercise_type),
      );
    },
  });
  return data ?? NONE;
}
