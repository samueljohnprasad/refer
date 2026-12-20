// ponytail: state and side effects for the Thought Catcher wizard (.agents/thought-catcher.html). Step order,
// rules and copy live in domain/; JSX lives in ThoughtCatcherView. Saves to the app's real exercise entry,
// the coping-card store and home's local reflections.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Keyboard } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import * as Haptics from 'expo-haptics';
import { HappiStage } from '@/src/components/ui/happy-scene/HappiStage';
import { useHappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { matchesCrisis } from '@/src/domains/onboarding/domain/crisis';
import { useExerciseMutation } from '@/src/hooks/useExerciseMutation';
import { useCopingCards } from '@/src/hooks/useCopingCards';
import { toPracticeContext } from '@/src/domains/practice/model/practiceContext';
import { freshDraft, type IsTrueAnswer, type ThoughtCatcherDraft } from '../../domain/types';
import { entrySaved, rungStarted, stepUpChosen, stepUpOffered } from '@/src/domains/exercises/data/loggingEvents';
import { emitRewardHint } from '@/src/lib/rewardChipBus';
import { markDoneToday } from '@/src/lib/doneTodayBus';
import { buildExerciseRoute } from '@/src/screens/ExercisesScreen/exerciseScreenUtils';
import { STAGE_NAMES, STEP_ORDER, WRITING_RULES, canContinue, isWritingStep, nextLabel, nextStep, prevStep, stageIndexOf, stageProgress, writingIsValid, type StepId, type WritingKey } from '../../domain/steps';
import { prependStarter } from '../../domain/text';
import { saveThoughtCatcherReflection } from '../../data/saveReflection';
import { buildEntryPayload, ymd } from '../../data/buildEntryPayload';
import { clearPausedEntry, readPausedEntry, writePausedEntry } from '../../data/pausedEntry';
import { readCaughtResponse } from '../../data/caughtEntry';
import { dropQueued, queueSave, readOutbox } from '../../data/outbox';
import { ThoughtCatcherView } from '../presentation/views/ThoughtCatcherView';

// what editing a field invalidates downstream (`live` on the prototype's steps); the situation resets nothing
const WRITE_RESETS: Record<WritingKey, Partial<ThoughtCatcherDraft>> = {
  situation: {},
  thought: { post: null, isTrue: null, cardSaved: false },
  balanced: { post: null, cardSaved: false },
};

export function ThoughtCatcherContainer(): React.JSX.Element {
  const [step, setStep] = useState<StepId>('intro');
  const [firstStep, setFirstStep] = useState<StepId | null>(null); // 'intro' normally; 'situation' when an unfinished fair thought resumes
  const [entryId, setEntryId] = useState(() => randomUUID()); // one sitting, one row
  const startedAt = useRef(new Date()); // selected_date is fixed at sitting start (AD-25)
  const [draft, setDraft] = useState<ThoughtCatcherDraft>(freshDraft());
  const [crisis, setCrisis] = useState(false); // lasts the whole session: Happi never comes back after a crisis phrase
  const [helpOpen, setHelpOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [sync, setSync] = useState<'pending' | 'synced' | 'queued'>('pending'); // pending until a write is acknowledged or queued
  const motion = useHappiGuideMotion();
  const { save } = useExerciseMutation();
  const launch = useLocalSearchParams<{ practiceSessionId?: string; pathId?: string; pathVersion?: string; practiceSource?: string; practiceId?: string }>();
  const { practiceSessionId, pathId, pathVersion, practiceSource, practiceId } = launch;
  const practice = useMemo(
    () => toPracticeContext({ practiceSessionId, pathId, pathVersion, practiceSource, practiceId }),
    [practiceSessionId, pathId, pathVersion, practiceSource, practiceId],
  );
  const { saveCard } = useCopingCards();
  const crisisTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // AD-24: one `rung_started` the first time the thought step is reached, one `step_up_offered` the first time
  // the checkpoint is reached, and one `entry_saved` once the summary has something to show — each guarded by a
  // ref keyed by this sitting's entryId, mirroring useHomeAsk.ts's one-shot pattern.
  const thoughtStarted = useRef<string | null>(null);
  useEffect(() => {
    if (step === 'thought' && thoughtStarted.current !== entryId) {
      thoughtStarted.current = entryId;
      rungStarted(2);
    }
  }, [step, entryId]);

  const stepUpShown = useRef<string | null>(null);
  useEffect(() => {
    if (step === 'checkpoint' && stepUpShown.current !== entryId) {
      stepUpShown.current = entryId;
      stepUpOffered();
    }
  }, [step, entryId]);

  const savedLogged = useRef<string | null>(null);
  useEffect(() => {
    if (step === 'summary' && sync !== 'pending' && savedLogged.current !== entryId) {
      savedLogged.current = entryId;
      entrySaved({ entryId, rung: draft.checked ? 3 : 2, trap: draft.trap, hard: false, sync });
      emitRewardHint({ sourceId: 'catch', quiet: draft.helpShown });
    }
  }, [step, sync, entryId, draft.checked, draft.trap, draft.helpShown]);

  // the prototype's pose: Happi is proud unless the thought feels more believable; the caught-only summary just catches
  useEffect(() => {
    if (step !== 'summary') { motion.setPose(ActingPose.Catch); return; }
    const proud = draft.checked && (draft.post ?? draft.intensity) <= draft.intensity;
    motion.setPose(proud ? ActingPose.Pride : ActingPose.Catch);
    if (draft.checked) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    void (async () => {
      // AD-14: an unfinished fair thought restores its id, date, step and text onto the same row
      const paused = await readPausedEntry();
      let caught: Awaited<ReturnType<typeof readCaughtResponse>> = null;
      let unreadable = false; // offline or guest: keep the draft, start a fresh sitting meanwhile
      if (paused) try { caught = await readCaughtResponse(paused.entryId); } catch { unreadable = true; }
      if (paused && caught) {
        const [y, m, d] = paused.selectedDate.split('-').map(Number);
        startedAt.current = new Date(y, m - 1, d);
        setEntryId(paused.entryId);
        setDraft({ ...freshDraft(), situation: caught.situation ?? '', thought: caught.automaticThought, trap: caught.trap ?? null, intensity: caught.intensity, balanced: paused.text });
        setFirstStep('situation');
        setStep('balanced');
        return;
      }
      // row confirmed missing and not waiting in the outbox, so the draft is stale
      if (paused && !unreadable && !(await readOutbox()).some((x) => x.id === paused.entryId)) void clearPausedEntry();
      setFirstStep('intro');
    })();
  }, []);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardWillShow', () => setTyping(true));
    const hide = Keyboard.addListener('keyboardWillHide', () => setTyping(false));
    return () => { show.remove(); hide.remove(); clearTimeout(crisisTimer.current); clearTimeout(toastTimer.current); clearTimeout(finishTimer.current); };
  }, []);

  const flash = useCallback((message: string) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const openHelp = useCallback(() => { setCrisis(true); setHelpOpen(true); }, []);

  // opens once per run; the next Continue goes through
  const crisisCheck = useCallback((text: string): boolean => {
    if (draft.helpShown || !matchesCrisis(text)) return false;
    setDraft((d) => ({ ...d, helpShown: true }));
    openHelp();
    return true;
  }, [draft.helpShown, openHelp]);

  const persistText = useCallback((text: string) => {
    void writePausedEntry({ entryId, selectedDate: ymd(startedAt.current), text });
  }, [entryId]);

  const onWrite = useCallback((key: WritingKey, value: string) => {
    if (key === 'balanced') persistText(value);
    setDraft((d) => ({ ...d, [key]: value, ...WRITE_RESETS[key] }));
    clearTimeout(crisisTimer.current);
    crisisTimer.current = setTimeout(() => crisisCheck(value), 1500);
  }, [crisisCheck, persistText]);

  const onStarter = useCallback((starter: string) => {
    const text = prependStarter(draft.balanced, starter);
    persistText(text);
    setDraft((d) => ({ ...d, balanced: text, post: null, cardSaved: false }));
  }, [draft.balanced, persistText]);

  // moving the first rating only clears the second; the second starts at the first
  const onRate = useCallback((key: 'intensity' | 'post', value: number) => {
    setDraft((d) => {
      if (key === 'post') return { ...d, post: value };
      return value === d.intensity ? d : { ...d, intensity: value, post: null };
    });
  }, []);

  // AD-26: a failed or user-less write is queued by entry id instead of swallowed
  const persist = useCallback(async (d: ThoughtCatcherDraft): Promise<boolean> => {
    const payload = { ...buildEntryPayload(d, startedAt.current), practice };
    setSync('pending');
    try {
      await save(payload, entryId);
      void dropQueued(entryId);
      setSync('synced');
      return true;
    } catch {
      await queueSave(entryId, payload);
      setSync('queued');
      return false;
    }
  }, [save, entryId, practice]);

  // AD-14: reaching the checkpoint is the first durable write (the caught thought); going back and on again upserts the same id.
  // The local reflection below always saves, so Home counts the entry even when the write is queued.
  const saveCaught = useCallback(async (d: ThoughtCatcherDraft) => {
    markDoneToday('thought_catcher'); // Today ticks now, even when the write below is queued
    await persist(d);
    await saveThoughtCatcherReflection(d, entryId);
  }, [persist, entryId]);

  // AD-14: a fair thought upgrades the same row to rung 3 and ends the draft
  const saveFair = useCallback(async () => {
    const next = { ...draft, checked: true };
    setDraft(next);
    await persist(next);
    await saveThoughtCatcherReflection(next, entryId);
    await clearPausedEntry(); // saved or queued, the text now lives in the row or the outbox
  }, [draft, persist, entryId]);

  const onCheckIt = useCallback(() => {
    stepUpChosen('write');
    rungStarted(3);
    persistText(draft.balanced);
    setStep('isTrue');
  }, [draft.balanced, persistText]);

  const onSaveForNow = useCallback(() => {
    stepUpChosen('stop');
    void clearPausedEntry();
    setStep('summary');
  }, []);

  const onIsTrue = useCallback((answer: IsTrueAnswer) => {
    Haptics.selectionAsync();
    setDraft((d) => ({ ...d, isTrue: answer }));
  }, []);

  // the entry is already kept by now; Save and finish confirms it, then leaves (the prototype restarts instead)
  const finish = useCallback(() => {
    if (finishTimer.current) return;
    flash('Saved. It’s yours.');
    finishTimer.current = setTimeout(() => router.back(), 900);
  }, [flash]);

  const onNext = useCallback(() => {
    if (step === 'summary') { finish(); return; }
    if (step === 'checkpoint') { onCheckIt(); return; }
    if (isWritingStep(step) && crisisCheck(draft[step])) return;
    if (!canContinue(step, draft)) return;
    if (step === 'intensity') void saveCaught(draft);
    if (step === 'rate2') { void saveFair(); setStep('summary'); return; }
    setStep(nextStep(step));
  }, [step, draft, crisisCheck, saveCaught, saveFair, onCheckIt, finish]);

  const prev = firstStep !== null && step !== firstStep ? prevStep(step, draft.checked) : null;
  const onBack = useCallback(() => { if (prev) setStep(prev); }, [prev]);

  const onClose = useCallback(() => {
    // from the checkpoint on, the catch is already kept
    const kept = STEP_ORDER.indexOf(step) >= STEP_ORDER.indexOf('checkpoint');
    if (step === 'intro' || kept || !(draft.situation.trim() || draft.thought.trim())) { router.back(); return; }
    Alert.alert('Leave this exercise?', 'What you wrote so far won’t be saved.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => router.back() },
    ]);
  }, [step, draft.situation, draft.thought]);

  const onSaveCard = useCallback(async () => {
    if (draft.cardSaved || !draft.balanced.trim()) return;
    try {
      await saveCard({ exercise_type: 'thought_catcher', original_thought: draft.thought.trim(), reframe_text: draft.balanced.trim(), reframe_label: 'Balanced thought' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setDraft((d) => ({ ...d, cardSaved: true }));
      flash('Saved to coping cards');
    } catch {
      flash('Could not save this coping card. Try again.');
    }
  }, [draft, saveCard, flash]);

  const progress = stageProgress(step, draft.checked);
  const hint = isWritingStep(step) && !writingIsValid(step, draft[step]) ? WRITING_RULES[step].hint : '';
  const stageIndex = stageIndexOf(step);
  const progressText = step === 'intro' ? 'Not started' : step === 'summary' ? 'Done' : `${STAGE_NAMES[stageIndex]}, part ${stageIndex + 1} of ${STAGE_NAMES.length}`;

  if (firstStep === null) return <></>; // any paused draft still loading

  return (
    <ThoughtCatcherView
      step={step}
      draft={draft}
      progress={progress}
      progressText={progressText}
      canGoBack={prev !== null}
      nextLabel={nextLabel(step, draft.isTrue)}
      nextEnabled={canContinue(step, draft)}
      hint={hint}
      typing={typing}
      helpOpen={helpOpen}
      toast={toast}
      happi={crisis ? undefined : (width) => <HappiStage motion={motion} size="scene" width={width} />}
      onBack={onBack}
      onNext={onNext}
      onSaveForNow={onSaveForNow}
      onHelp={openHelp}
      onCloseHelp={() => setHelpOpen(false)}
      onClose={onClose}
      onWrite={onWrite}
      onStarter={onStarter}
      onRate={onRate}
      onIsTrue={onIsTrue}
      onSaveCard={() => void onSaveCard()}
      onGoDeeper={() => router.push(buildExerciseRoute('thought_reframing') as never)}
    />
  );
}
