
// ponytail: hatch onboarding step machine. Mirrors .agents/onboarding-hatch.html's go()/enter() shell: the outgoing
// screen fades 120 ms (`leave`), then the next one is mounted (its own Rise entrance plays), a second go() during
// the fade is ignored. Persistence happens as each step is left, so a killed app keeps what was already saved.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { Easing, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { initCompanion } from '@/src/domains/companion';
import { saveHatch } from '../../data/hatchStorage';
import { completeHatch, scheduleHatchReminder } from '../../data/hatchRepository';
import type { HatchState, HatchStep, TimeId } from '../../domain/hatch';
import { HatchFlowContext, type HatchFlow } from './HatchFlowContext';
import { useHatchLog } from './useHatchLog';
import { useHatchState } from './useHatchState';
import { H1HelloScreen } from '../presentation/screens/H1HelloScreen';
import { H2EggScreen } from '../presentation/screens/H2EggScreen';
import { H3HatchScreen } from '../presentation/screens/H3HatchScreen';
import { H4NameScreen } from '../presentation/screens/H4NameScreen';
import { H6FocusScreen } from '../presentation/screens/H6FocusScreen';
import { H7CheckinScreen } from '../presentation/screens/H7CheckinScreen';
import { H8EnergyScreen } from '../presentation/screens/H8EnergyScreen';
import { H9GrowScreen } from '../presentation/screens/H9GrowScreen';
import { H10TodayScreen } from '../presentation/screens/H10TodayScreen';
import { H11NudgeScreen } from '../presentation/screens/H11NudgeScreen';
import { SosSheet } from '../presentation/sheets/SosSheet';

const LEAVE_MS = 120;
const LEAVE_EASE = Easing.bezier(0, 0, 0.58, 1); // CSS `ease-out`, as the prototype's leave fade

const SCREENS: Record<HatchStep, () => React.JSX.Element> = {
  h1: H1HelloScreen, h2: H2EggScreen, h3: H3HatchScreen, h4: H4NameScreen, h6: H6FocusScreen,
  h7: H7CheckinScreen, h8: H8EnergyScreen, h9: H9GrowScreen, h10: H10TodayScreen, h11: H11NudgeScreen,
};

/** what a step has earned by the time the user leaves it */
function persistLeaving(from: HatchStep, s: HatchState): void {
  if (from === 'h4') void saveHatch({ egg: s.egg.id, name: s.name, pronouns: s.pronouns });
  else if (from === 'h7' && s.word) void saveHatch({ word: s.word, note: s.note, checkinAt: Date.now() });
}

export interface HatchOnboardingContainerProps {
  userId?: string;
  /** H11 done: Home takes over */
  onComplete: () => void;
  onRequestSignIn: () => void;
}

export function HatchOnboardingContainer({ userId, onComplete, onRequestSignIn }: HatchOnboardingContainerProps): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const log = useHatchLog();
  const { state, latest, setters } = useHatchState();
  const [step, setStep] = useState<HatchStep>('h1');
  const [typing, setTyping] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [leaving, setLeaving] = useState(false); // prototype: the outgoing screen is pointer-events:none during its fade

  const leave = useSharedValue(1);
  const stepRef = useRef<HatchStep>('h1');
  const leavingRef = useRef(false);
  const finishedRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    log('onboarding_start');
    return () => clearTimeout(timer.current);
  }, [log]);

  const swap = useCallback((next: HatchStep): void => {
    persistLeaving(stepRef.current, latest());
    stepRef.current = next;
    setTyping(false); // enter() clears the typing class on every screen change
    setStep(next);
    setLeaving(false);
    leavingRef.current = false;
  }, [latest]);

  // `leave` returns to 1 only after the new screen has committed; resetting it inside swap() lets the UI thread
  // show the old screen at full opacity for a few frames before React swaps it
  useLayoutEffect(() => {
    leave.value = 1;
  }, [step, leave]);

  const go = useCallback((next: HatchStep): void => {
    if (reducedMotion) return stepRef.current === next ? undefined : swap(next); // a double tap must not persist the next step early
    if (leavingRef.current) return;
    leavingRef.current = true;
    setLeaving(true);
    leave.value = withTiming(0, { duration: LEAVE_MS, easing: LEAVE_EASE });
    timer.current = setTimeout(() => swap(next), LEAVE_MS);
  }, [reducedMotion, swap, leave]);

  // Android back: closes the SOS sheet; mid-flow it would pop the route (index then redirects to H1, restarting the
  // flow), so it is swallowed. H1 keeps the default so the user can still leave the app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sosOpen) { setSosOpen(false); return true; }
      return stepRef.current !== 'h1';
    });
    return () => sub.remove();
  }, [sosOpen]);

  const openSos = useCallback((): void => {
    log('sos_opened', { screen: stepRef.current });
    setSosOpen(true);
  }, [log]);

  const turnOnReminder = useCallback(
    (time: TimeId): Promise<boolean> => scheduleHatchReminder(time, latest().name),
    [latest],
  );

  const finish = useCallback((): void => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const s = latest();
    const reminder = s.reminder ?? 'none';
    log('home_reached', { name: s.name, egg: s.egg.id, user_named: s.user ? 'yes' : 'no', focus: s.focus.t, reminder });
    void initCompanion(userId); // the first-time call (FR-25); never awaited, so Home is never held up by it
    void (async (): Promise<void> => {
      try {
        await Promise.all([saveHatch({ reminder }), completeHatch(userId, s.user)]);
      } catch {
        // a failed save must not block Home
      } finally {
        onComplete();
      }
    })();
  }, [latest, log, userId, onComplete]);

  const flow = useMemo<HatchFlow>(
    () => ({ state, ...setters, go, leave, openSos, typing, setTyping, log, reducedMotion, turnOnReminder, requestSignIn: onRequestSignIn, finish }),
    [state, setters, go, leave, openSos, typing, log, reducedMotion, turnOnReminder, onRequestSignIn, finish],
  );

  const Screen = SCREENS[step];
  return (
    <HatchFlowContext.Provider value={flow}>
      <View className="flex-1 bg-happy-bg">
        {/* the sheet is modal: the screen behind it leaves the accessibility tree while it is open */}
        <View
          className="flex-1"
          pointerEvents={leaving ? 'none' : 'auto'}
          accessibilityElementsHidden={sosOpen}
          importantForAccessibility={sosOpen ? 'no-hide-descendants' : 'auto'}
        >
          <Screen key={step} />
        </View>
        <SosSheet visible={sosOpen} onClose={() => setSosOpen(false)} />
      </View>
    </HatchFlowContext.Provider>
  );
}
