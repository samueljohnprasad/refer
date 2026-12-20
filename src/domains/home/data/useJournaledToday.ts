// Whether a journal entry is dated today (the "Write in your journal" row). journal_records.selected_date is a timestamp, so
// today is the local midnight-to-midnight range. Keyed 'journal_today' so useSaveJournal can invalidate it after a save.
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/src/context/AuthContext';
import { supabase } from '@/src/network/auth/supabase';
import { useToday } from './useToday';

export function useJournaledToday(): boolean {
  const { user } = useAuth();
  const userId = user?.id;
  const day = useToday();
  const { data } = useQuery({
    queryKey: ['journal_today', userId, day],
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async (): Promise<boolean> => {
      const [y, m, d] = day.split('-').map(Number);
      const { count, error } = await supabase
        .from('journal_records')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId!)
        .gte('selected_date', new Date(y, m - 1, d).toISOString())
        .lt('selected_date', new Date(y, m - 1, d + 1).toISOString());
      if (error) throw error;
      return (count ?? 0) > 0;
    },
  });
  return data ?? false;
}
