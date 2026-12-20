// ponytail: the one seam between the flow container and every hatch screen. Screens read state and call
// these actions; they never touch router, storage or analytics. The provider lives in HatchOnboardingContainer.
import { createContext, useContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import type {
  EggDef, FocusDef, HatchEvent, HatchState, HatchStep, Pronoun, ReminderChoice, TimeId,
} from '../../domain/hatch';

export interface HatchFlow {
  state: HatchState;
  setEgg: (egg: EggDef) => void;
  setName: (name: string) => void;
  setPronouns: (p: Pronoun) => void;
  setUser: (user: string) => void;
  setFocus: (focus: FocusDef) => void;
  setWord: (word: string) => void;
  setNote: (note: string) => void;
  setReminder: (r: ReminderChoice) => void;

  /** screen change: outgoing screen fades 120 ms (`leave`), then the step swaps; a second call during the fade is ignored.
   *  Under reduced motion the swap is immediate. */
  go: (step: HatchStep) => void;
  /** 1 while a screen is showing, eases to 0 over 120 ms during go(); HatchScaffold maps it to header/main/footer opacity */
  leave: SharedValue<number>;

  /** SOS sheet over the current screen; closing returns to the same screen and never advances the flow */
  openSos: () => void;

  /** a text field is focused: Happi hosts that are not `stay` fade to 0 / scale .96 over 200 ms */
  typing: boolean;
  setTyping: (typing: boolean) => void;

  log: (event: HatchEvent, data?: Record<string, unknown>) => void;
  reducedMotion: boolean;

  /** H11 "Turn on": schedules the daily reminder and shows the real system permission prompt.
   *  Resolves true when permission was granted and the reminder is scheduled. */
  turnOnReminder: (time: TimeId) => Promise<boolean>;
  /** H1 "I have a backup": opens the existing sign-in sheet so a returning user can restore their account */
  requestSignIn: () => void;
  /** end of H11 ("Go home" / "Not now" path): persist + route to the existing Home tab */
  finish: () => void;
}

export const HatchFlowContext = createContext<HatchFlow | null>(null);

export function useHatchFlow(): HatchFlow {
  const flow = useContext(HatchFlowContext);
  if (!flow) throw new Error('useHatchFlow must be used inside HatchOnboardingContainer');
  return flow;
}
