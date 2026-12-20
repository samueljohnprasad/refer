// ponytail: state and side effects for the Behavioral Activation wizard (.agents/behavioral-activation.html). Step order, labels and rules
// live in domain/; JSX lives in BehavioralActivationView. Like the prototype it keeps nothing until Save and finish: leaving discards
// the draft. The save is the app's real exercise entry, so it shows up in My Log and Practice stats like every other activation.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import * as Haptics from 'expo-haptics';
import { usePostHog } from 'posthog-react-native';
import { useTranslation } from 'react-i18next';
import { useXPOptional } from '@/src/context/XPContext';
import { useExerciseMutation } from '@/src/hooks/useExerciseMutation';
import { trackD0Milestone } from '@/src/hooks/useRetentionTracker';
import { toPracticeContext } from '@/src/domains/practice/model/practiceContext';
import { BEHAVIORAL_ACTIVATION_INITIAL, behavioralActivationConfig } from '@/src/exercises/behavioralActivation/config';
import { markBaCrisis } from '@/src/exercises/behavioralActivation/baHelp';
import { XPActionType } from '@/src/types/xp';
import type { BehavioralActivationResponse, ExerciseSavePayload } from '@/src/types/exerciseFlow';
import { formateDate_y_m_d } from '@/src/utils/date';
import { STEP_ORDER, canContinue, nextLabel, progressText, stageProgress } from '../../domain/steps';
import { BehavioralActivationView } from '../presentation/views/BehavioralActivationView';

export function BehavioralActivationContainer(): React.JSX.Element {
  const { t } = useTranslation('exercises');
  const [idx, setIdx] = useState(0);
  const [response, setResponse] = useState<BehavioralActivationResponse>(BEHAVIORAL_ACTIVATION_INITIAL);
  const [toast, setToast] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [entryId] = useState(() => randomUUID()); // one sitting, one row, so a retried save upserts instead of duplicating
  const startedAt = useRef(new Date()); // selected_date is fixed at sitting start
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { save } = useExerciseMutation();
  const xp = useXPOptional();
  const posthog = usePostHog();
  const { practiceSessionId, pathId, pathVersion, practiceSource, practiceId } =
    useLocalSearchParams<{ practiceSessionId?: string; pathId?: string; pathVersion?: string; practiceSource?: string; practiceId?: string }>();
  const practice = useMemo(
    () => toPracticeContext({ practiceSessionId, pathId, pathVersion, practiceSource, practiceId }),
    [practiceSessionId, pathId, pathVersion, practiceSource, practiceId],
  );

  useEffect(() => () => { clearTimeout(toastTimer.current); clearTimeout(finishTimer.current); }, []);

  const step = STEP_ORDER[idx];
  const last = idx === STEP_ORDER.length - 1;

  const flash = useCallback((message: string) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const onUpdate = useCallback((partial: Partial<BehavioralActivationResponse>) => setResponse((r) => ({ ...r, ...partial })), []);

  const onSave = useCallback(async () => {
    if (saving || finishTimer.current) return;
    setSaving(true);
    const payload: ExerciseSavePayload = {
      exercise_type: 'behavioral_activation',
      schema_version: behavioralActivationConfig.schemaVersion,
      status: 'completed',
      current_step: 'summary',
      completed_steps: [...STEP_ORDER],
      step_index: STEP_ORDER.length - 1,
      response,
      step_timings: {},
      selected_date: formateDate_y_m_d(startedAt.current),
      practice,
    };
    try {
      await save(payload, entryId);
    } catch {
      setSaving(false);
      Alert.alert(t('flow.ui.saveFailed'), t('flow.ui.tryAgain'));
      return;
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    posthog?.capture('exercise_completed', { exercise_type: 'behavioral_activation', step_count: STEP_ORDER.length });
    void trackD0Milestone('first_exercise');
    xp?.awardXP(XPActionType.EXERCISE_COMPLETE, { customDescription: behavioralActivationConfig.title });
    // the prototype restarts here; the app leaves, once the toast has been read
    flash('Saved. It’s yours.');
    finishTimer.current = setTimeout(() => router.back(), 900);
  }, [saving, response, practice, save, entryId, t, posthog, xp, flash]);

  const onNext = useCallback(() => {
    if (last) { void onSave(); return; }
    if (!canContinue(step, response)) return;
    // the prototype preselects the first activity as the one to try now, and "I did it" is what records that it happened
    if (STEP_ORDER[idx + 1] === 'now' && !response.activities.includes(response.tryNow)) onUpdate({ tryNow: response.activities[0] });
    if (step === 'do') onUpdate({ didIt: true });
    setIdx((i) => i + 1);
  }, [last, onSave, step, response, idx, onUpdate]);

  const onBack = useCallback(() => setIdx((i) => Math.max(0, i - 1)), []);

  // "Edit answers" goes back to the first question, everything kept
  const onEdit = useCallback(() => setIdx(1), []);

  const onHelp = useCallback(() => { markBaCrisis(); setHelpOpen(true); }, []);
  const onCloseHelp = useCallback(() => setHelpOpen(false), []);

  const onClose = useCallback(() => {
    if (idx === 0) { router.back(); return; }
    Alert.alert('Leave this exercise?', 'What you chose so far won’t be saved.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => router.back() },
    ]);
  }, [idx]);

  return (
    <BehavioralActivationView
      step={step}
      response={response}
      progress={stageProgress(step)}
      progressText={progressText(step)}
      canGoBack={idx > 0}
      nextLabel={nextLabel(step)}
      nextEnabled={canContinue(step, response) && !saving}
      toast={toast}
      helpOpen={helpOpen}
      onUpdate={onUpdate}
      onBack={onBack}
      onNext={onNext}
      onEdit={onEdit}
      onClose={onClose}
      onHelp={onHelp}
      onCloseHelp={onCloseHelp}
      flash={flash}
    />
  );
}
