// ponytail: state and side effects for the Thought Reframing wizard (.agents/thought-reframing.html). Step order, labels and rules live
// in domain/; JSX lives in ThoughtReframingView. Like the prototype it keeps nothing until Save and finish: leaving discards the draft.
// The save is the app's real exercise entry, so it shows up in My Log and Practice stats like every other reframing.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Keyboard } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import * as Haptics from 'expo-haptics';
import { usePostHog } from 'posthog-react-native';
import { useTranslation } from 'react-i18next';
import { useXPOptional } from '@/src/context/XPContext';
import { useExerciseMutation } from '@/src/hooks/useExerciseMutation';
import { trackD0Milestone } from '@/src/hooks/useRetentionTracker';
import { toPracticeContext } from '@/src/domains/practice/model/practiceContext';
import { THOUGHT_REFRAMING_INITIAL, thoughtReframingConfig } from '@/src/exercises/thoughtReframing/config';
import { XPActionType } from '@/src/types/xp';
import type { ExerciseSavePayload, ThoughtReframingResponse } from '@/src/types/exerciseFlow';
import { formateDate_y_m_d } from '@/src/utils/date';
import { STEP_ORDER, canContinue, nextLabel, progressText, stageProgress } from '../../domain/steps';
import { ThoughtReframingView } from '../presentation/views/ThoughtReframingView';

export function ThoughtReframingContainer(): React.JSX.Element {
  const { t } = useTranslation('exercises');
  const [idx, setIdx] = useState(0);
  const [response, setResponse] = useState<ThoughtReframingResponse>(THOUGHT_REFRAMING_INITIAL);
  const [toast, setToast] = useState<string | null>(null);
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

  const onUpdate = useCallback((partial: Partial<ThoughtReframingResponse>) => setResponse((r) => ({ ...r, ...partial })), []);

  const onSave = useCallback(async () => {
    if (saving || finishTimer.current) return;
    setSaving(true);
    // the after-rating starts at the before-rating, so an untouched slider saves "same", not nothing
    const final: ThoughtReframingResponse = {
      ...response,
      situation: response.situation.trim(),
      automaticThought: response.automaticThought.trim(),
      balancedThought: response.balancedThought.trim(),
      postIntensity: response.postIntensity ?? response.intensity,
    };
    const payload: ExerciseSavePayload = {
      exercise_type: 'thought_reframing',
      schema_version: thoughtReframingConfig.schemaVersion,
      status: 'completed',
      current_step: 'summary',
      completed_steps: [...STEP_ORDER],
      step_index: STEP_ORDER.length - 1,
      response: final,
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
    posthog?.capture('exercise_completed', { exercise_type: 'thought_reframing', step_count: STEP_ORDER.length });
    void trackD0Milestone('first_exercise');
    xp?.awardXP(XPActionType.EXERCISE_COMPLETE, { customDescription: thoughtReframingConfig.title });
    // the prototype restarts here; the app leaves, once the toast has been read
    flash('Saved to your exercise history');
    finishTimer.current = setTimeout(() => router.back(), 900);
  }, [saving, response, practice, save, entryId, t, posthog, xp, flash]);

  const onNext = useCallback(() => {
    if (last) { void onSave(); return; }
    if (!canContinue(step, response)) return;
    Keyboard.dismiss();
    setIdx((i) => i + 1);
  }, [last, onSave, step, response]);

  const onBack = useCallback(() => {
    if (idx === 0) return;
    Keyboard.dismiss();
    setIdx((i) => i - 1);
  }, [idx]);

  // "Edit answers" goes back to the first question, everything kept
  const onEdit = useCallback(() => setIdx(1), []);

  const onClose = useCallback(() => {
    if (idx === 0) { router.back(); return; }
    Alert.alert('Leave this exercise?', 'What you wrote so far won’t be saved.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => router.back() },
    ]);
  }, [idx]);

  return (
    <ThoughtReframingView
      step={step}
      response={response}
      progress={stageProgress(step)}
      progressText={progressText(step)}
      canGoBack={idx > 0}
      nextLabel={nextLabel(step, response)}
      nextEnabled={canContinue(step, response) && !saving}
      toast={toast}
      onUpdate={onUpdate}
      onBack={onBack}
      onNext={onNext}
      onEdit={onEdit}
      onClose={onClose}
      flash={flash}
    />
  );
}
