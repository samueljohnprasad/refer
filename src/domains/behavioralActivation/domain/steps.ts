// ponytail: the wizard's step order, stage segments, button labels and validity — pure, matching .agents/behavioral-activation.html's
// `steps` and `show()`. Ids are the exercise config's own, so the saved entry reads like every other activation entry.
import { MAX_ACTIVITIES, isPlanned } from '@/src/exercises/behavioralActivation/activities';
import type { BehavioralActivationResponse as R } from '@/src/types/exerciseFlow';

export type StepId = 'intro' | 'mood' | 'pick' | 'size' | 'plan' | 'now' | 'expect' | 'do' | 'feel' | 'mood_after' | 'summary';

export const STEP_ORDER: readonly StepId[] = ['intro', 'mood', 'pick', 'size', 'plan', 'now', 'expect', 'do', 'feel', 'mood_after', 'summary'];

export const STAGE_NAMES = ['Pick', 'Plan', 'Do', 'Notice'] as const;

// the header's four segments; intro and summary sit outside them
const STAGE: Partial<Record<StepId, number>> = { mood: 0, pick: 0, size: 1, plan: 1, now: 1, expect: 2, do: 2, feel: 3, mood_after: 3 };

export const stageIndexOf = (step: StepId): number => STAGE[step] ?? 0;

/** Fill (0-100) of each segment: it fills as that stage's steps are done. */
export function stageProgress(step: StepId): number[] {
  if (step === 'intro') return [0, 0, 0, 0];
  if (step === 'summary') return [100, 100, 100, 100];
  const current = stageIndexOf(step);
  return STAGE_NAMES.map((_, g) => {
    if (current > g) return 100;
    if (current < g) return 0;
    const inStage = STEP_ORDER.filter((s) => STAGE[s] === g);
    return Math.round(((inStage.indexOf(step) + 1) / inStage.length) * 100);
  });
}

export const progressText = (step: StepId): string =>
  step === 'intro' ? 'Not started' : step === 'summary' ? 'Done' : `${STAGE_NAMES[stageIndexOf(step)]}, part ${stageIndexOf(step) + 1} of ${STAGE_NAMES.length}`;

const NEXT_LABEL: Partial<Record<StepId, string>> = { intro: 'Begin', do: 'I did it', summary: 'Save and finish' };

export const nextLabel = (step: StepId): string => NEXT_LABEL[step] ?? 'Continue';

export function canContinue(step: StepId, r: R): boolean {
  if (step === 'pick') return r.activities.length >= 1 && r.activities.length <= MAX_ACTIVITIES;
  if (step === 'plan') return r.activities.every((k) => isPlanned(r, k));
  if (step === 'now') return r.activities.includes(r.tryNow);
  return true;
}
