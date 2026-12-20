// ponytail: pure JSX for every screen of .agents/behavioral-activation.html — all state and handlers arrive as props from
// BehavioralActivationContainer. The step bodies are the exercise's own (src/exercises/behavioralActivation); this is the page around
// them: header (back, four stage segments, Get help, close), a 16-gutter scrolling main, the footer, the toast and the help sheet.
import React from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ScopedTheme } from 'uniwind';
import { StatusBar } from 'expo-status-bar';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { ExercisePoseContext } from '@/src/components/exercise/steps/exercisePose';
import { ExerciseHeader, ExerciseFooter, Toast, EXERCISE_EASE } from '@/src/domains/thoughtCatcher/ui/presentation/components/ExerciseChrome';
import { BASummaryStep } from '@/src/exercises/behavioralActivation/BASummaryStep';
import { BaDoStep, BaFeltStep, BaGuessStep, BaMoodAfterStep, BaMoodBeforeStep } from '@/src/exercises/behavioralActivation/baFeelSteps';
import { BaHelpSheet } from '@/src/exercises/behavioralActivation/baHelp';
import { BaIntroStep } from '@/src/exercises/behavioralActivation/baIntroStep';
import { BaPickStep } from '@/src/exercises/behavioralActivation/baPickStep';
import { BaNowStep, BaPlanStep, BaSizeStep } from '@/src/exercises/behavioralActivation/baPlanSteps';
import type { BehavioralActivationResponse, StepProps } from '@/src/types/exerciseFlow';
import type { StepId } from '../../../domain/steps';

export interface BehavioralActivationViewProps {
  step: StepId;
  response: BehavioralActivationResponse;
  progress: number[];
  progressText: string;
  canGoBack: boolean;
  nextLabel: string;
  nextEnabled: boolean;
  toast: string | null;
  helpOpen: boolean;
  onUpdate: (partial: Partial<BehavioralActivationResponse>) => void;
  onBack: () => void;
  onNext: () => void;
  /** the summary's "Edit answers" */
  onEdit: () => void;
  onClose: () => void;
  onHelp: () => void;
  onCloseHelp: () => void;
  flash: (message: string) => void;
}

export function BehavioralActivationView(p: BehavioralActivationViewProps): React.JSX.Element {
  const { step, response } = p;

  // the bodies were written for the generic runner; here the page owns navigation and the footer, so only data flows in
  const body: StepProps<BehavioralActivationResponse> = {
    response, onUpdate: p.onUpdate, onNext: p.onNext, onBack: p.onBack, onClose: p.onClose,
    canGoBack: p.canGoBack, isValid: p.nextEnabled, progress: 0, stepIndex: 0, totalSteps: 0,
  };

  const screen: Record<StepId, React.ReactNode> = {
    intro: <BaIntroStep />,
    mood: <BaMoodBeforeStep {...body} />,
    pick: <BaPickStep {...body} flash={p.flash} />,
    size: <BaSizeStep {...body} />,
    plan: <BaPlanStep {...body} />,
    now: <BaNowStep {...body} />,
    expect: <BaGuessStep {...body} />,
    do: <BaDoStep {...body} />,
    feel: <BaFeltStep {...body} />,
    mood_after: <BaMoodAfterStep {...body} />,
    summary: <BASummaryStep {...body} />,
  };

  // the prototype is light-only (`color-scheme: light`) and hardcodes light surfaces, so the dark token set must not apply here
  return (
    <ScopedTheme theme="light">
      <ExercisePoseContext.Provider value={ActingPose.Act}>
        <View className="flex-1 bg-happy-bg">
          <StatusBar style="dark" />
          <ExerciseHeader
            progress={p.progress}
            progressText={p.progressText}
            canGoBack={p.canGoBack}
            onBack={p.onBack}
            onHelp={p.onHelp}
            onClose={p.onClose}
          />
          {/* `main`: starts at the top on every step */}
          <ScrollView
            key={step}
            className="min-h-0 flex-1"
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              entering={FadeInDown.duration(280).easing(EXERCISE_EASE).withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] })}
              style={{ flexGrow: 1 }}
            >
              {screen[step]}
            </Animated.View>
          </ScrollView>
          <ExerciseFooter
            nextLabel={p.nextLabel}
            nextEnabled={p.nextEnabled}
            onNext={p.onNext}
            secondaryLabel={step === 'summary' ? 'Edit answers' : undefined}
            onSecondary={p.onEdit}
          />
          <Toast message={p.toast} />
          <BaHelpSheet visible={p.helpOpen} onClose={p.onCloseHelp} />
        </View>
      </ExercisePoseContext.Provider>
    </ScopedTheme>
  );
}
