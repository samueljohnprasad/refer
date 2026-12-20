// ponytail: pure JSX for every screen of .agents/thought-reframing.html — all state and handlers arrive as props from
// ThoughtReframingContainer. The step bodies are the exercise's own (src/exercises/thoughtReframing); this is the page around them:
// header (back, four stage segments, close), a 16-gutter scrolling main, the footer and the toast.
import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScopedTheme } from 'uniwind';
import { StatusBar } from 'expo-status-bar';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { ExercisePoseContext } from '@/src/components/exercise/steps/exercisePose';
import { ExerciseHeader, ExerciseFooter, Toast, EXERCISE_EASE, footerBottomPad } from '@/src/domains/thoughtCatcher/ui/presentation/components/ExerciseChrome';
import { TRIntroStep } from '@/src/exercises/thoughtReframing/TRIntroStep';
import {
  TRSituationStep, TRAutomaticThoughtStep, TREmotionsStep, TRDistortionsStep,
  TREvidenceForStep, TREvidenceAgainstStep, TRBalancedThoughtStep,
} from '@/src/exercises/thoughtReframing/customSteps';
import type { StepProps, ThoughtReframingResponse } from '@/src/types/exerciseFlow';
import type { StepId } from '../../../domain/steps';
import { BeliefStep } from '../components/BeliefStep';
import { SummaryStep } from '../components/SummaryStep';

const FIELD_GAP = 16; // air kept between a focused field and the footer

export interface ThoughtReframingViewProps {
  step: StepId;
  response: ThoughtReframingResponse;
  progress: number[];
  progressText: string;
  canGoBack: boolean;
  nextLabel: string;
  nextEnabled: boolean;
  toast: string | null;
  onUpdate: (partial: Partial<ThoughtReframingResponse>) => void;
  onBack: () => void;
  onNext: () => void;
  /** the summary's "Edit answers" */
  onEdit: () => void;
  onClose: () => void;
  flash: (message: string) => void;
}

export function ThoughtReframingView(p: ThoughtReframingViewProps): React.JSX.Element {
  const { step, response } = p;
  const { bottom } = useSafeAreaInsets();
  const [footerHeight, setFooterHeight] = React.useState(0);
  const lift = footerBottomPad(bottom);

  // the bodies were written for the generic runner; here the page owns navigation and the footer, so only data flows in
  const body: StepProps<ThoughtReframingResponse> & { flash: (message: string) => void } = {
    response, onUpdate: p.onUpdate, onNext: p.onNext, onBack: p.onBack, onClose: p.onClose,
    canGoBack: p.canGoBack, isValid: p.nextEnabled, progress: 0, stepIndex: 0, totalSteps: 0, flash: p.flash,
  };

  const screen: Record<StepId, React.ReactNode> = {
    intro: <TRIntroStep />,
    situation: <TRSituationStep {...body} />,
    automatic_thought: <TRAutomaticThoughtStep {...body} />,
    intensity: <BeliefStep kind="intensity" response={response} onUpdate={p.onUpdate} />,
    emotions: <TREmotionsStep {...body} />,
    distortions: <TRDistortionsStep {...body} />,
    evidence_for: <TREvidenceForStep {...body} />,
    evidence_against: <TREvidenceAgainstStep {...body} />,
    balanced_thought: <TRBalancedThoughtStep {...body} />,
    re_evaluate: <BeliefStep kind="re_evaluate" response={response} onUpdate={p.onUpdate} />,
    summary: <SummaryStep response={response} />,
  };

  // the prototype is light-only (`color-scheme: light`) and hardcodes light surfaces, so the dark token set must not apply here
  return (
    <ScopedTheme theme="light">
      <ExercisePoseContext.Provider value={ActingPose.Reframe}>
        <View className="flex-1 bg-happy-bg">
          <StatusBar style="dark" />
          <ExerciseHeader progress={p.progress} progressText={p.progressText} canGoBack={p.canGoBack} onBack={p.onBack} onClose={p.onClose} />
          {/* `main`: scrolls the focused field above the footer, and starts at the top on every step */}
          <KeyboardAwareScrollView
            key={step}
            className="min-h-0 flex-1"
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }}
            bottomOffset={Math.max(0, footerHeight - lift) + FIELD_GAP}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              entering={FadeInDown.duration(280).easing(EXERCISE_EASE).withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] })}
              style={{ flexGrow: 1 }}
            >
              {screen[step]}
            </Animated.View>
          </KeyboardAwareScrollView>
          {/* the footer rides the keyboard frame by frame, so its safe-area padding never has to change */}
          <KeyboardStickyView offset={{ closed: 0, opened: lift - 16 }}>
            <View onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}>
              <ExerciseFooter
                nextLabel={p.nextLabel}
                nextEnabled={p.nextEnabled}
                heavyLabel
                onNext={p.onNext}
                secondaryLabel={step === 'summary' ? 'Edit answers' : undefined}
                onSecondary={p.onEdit}
              />
            </View>
          </KeyboardStickyView>
          <Toast message={p.toast} />
        </View>
      </ExercisePoseContext.Provider>
    </ScopedTheme>
  );
}
