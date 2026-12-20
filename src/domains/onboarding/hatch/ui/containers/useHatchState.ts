// ponytail: flow state + a synchronous mirror ref. Screens call a setter and go() in the same handler (H4 Next),
// so go()/finish() read the ref, not the not-yet-rendered closure state.
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  initialHatchState, type EggDef, type FocusDef, type HatchState, type Pronoun, type ReminderChoice,
} from '../../domain/hatch';

export interface HatchStateApi {
  state: HatchState;
  /** always the latest committed values, safe to read right after a setter */
  latest: () => HatchState;
  setters: {
    setEgg: (egg: EggDef) => void;
    setName: (name: string) => void;
    setPronouns: (p: Pronoun) => void;
    setUser: (user: string) => void;
    setFocus: (focus: FocusDef) => void;
    setWord: (word: string) => void;
    setNote: (note: string) => void;
    setReminder: (r: ReminderChoice) => void;
  };
}

export function useHatchState(): HatchStateApi {
  const [state, setState] = useState<HatchState>(initialHatchState);
  const ref = useRef<HatchState>(state);

  const patch = useCallback((change: Partial<HatchState>): void => {
    ref.current = { ...ref.current, ...change };
    setState(ref.current);
  }, []);

  const setters = useMemo(
    () => ({
      setEgg: (egg: EggDef): void => patch({ egg }),
      setName: (name: string): void => patch({ name }),
      setPronouns: (pronouns: Pronoun): void => patch({ pronouns }),
      setUser: (user: string): void => patch({ user }),
      setFocus: (focus: FocusDef): void => patch({ focus }),
      setWord: (word: string): void => patch({ word }),
      setNote: (note: string): void => patch({ note }),
      setReminder: (reminder: ReminderChoice): void => patch({ reminder }),
    }),
    [patch],
  );

  const latest = useCallback((): HatchState => ref.current, []);
  return { state, latest, setters };
}
