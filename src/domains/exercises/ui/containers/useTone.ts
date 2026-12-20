import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readTone, writeTone, type Tone } from '../../data/prefs';

export interface UseTone {
  tone: Tone;
  setTone: (tone: Tone) => void;
}

// AD-22/AD-23: one reactive read of the tone preference, shared by every consumer (Home, the wizard, Settings)
// via the query cache, so a pick re-renders all of them without a Context provider. Pattern of useRecall's `forget`.
export function useTone(): UseTone {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ['tone'], queryFn: readTone, staleTime: Infinity, placeholderData: 'gentle' });

  const setTone = (tone: Tone) => {
    void writeTone(tone);
    queryClient.setQueryData(['tone'], tone);
  };

  return { tone: data ?? 'gentle', setTone };
}
