// ponytail: the wizard's step order, stage segments, button labels and validity — pure, matching .agents/thought-reframing.html's
// `steps` and `show()`. Ids are the exercise config's own, so the saved entry reads like every other reframing entry.
import type { ThoughtReframingResponse } from '@/src/types/exerciseFlow';
import { hasWords } from '@/src/exercises/thoughtReframing/trWriting';

export type StepId =
  | 'intro' | 'situation' | 'automatic_thought' | 'intensity' | 'emotions' | 'distortions'
  | 'evidence_for' | 'evidence_against' | 'balanced_thought' | 're_evaluate' | 'summary';

export const STEP_ORDER: readonly StepId[] = [
  'intro', 'situation', 'automatic_thought', 'intensity', 'emotions', 'distortions',
  'evidence_for', 'evidence_against', 'balanced_thought', 're_evaluate', 'summary',
];

export const STAGE_NAMES = ['Notice', 'Weigh', 'Reframe', 'Check'] as const;

// the header's four segments; intro and summary sit outside them
const STAGE: Partial<Record<StepId, number>> = {
  situation: 0, automatic_thought: 0, intensity: 0, emotions: 0, distortions: 0,
  evidence_for: 1, evidence_against: 1, balanced_thought: 2, re_evaluate: 3,
};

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

/** Naming a pattern or adding a fact is optional, so the button says so while the list is empty. */
export function nextLabel(step: StepId, r: ThoughtReframingResponse): string {
  if (step === 'intro') return 'Begin';
  if (step === 'summary') return 'Save and finish';
  if (step === 'distortions') return r.selectedDistortions.length ? 'Continue' : 'Skip for now';
  if (step === 'evidence_for') return r.evidenceFor.length ? 'Continue' : 'Skip for now';
  if (step === 'evidence_against') return r.evidenceAgainst.length ? 'Continue' : 'Skip for now';
  return 'Continue';
}

export function canContinue(step: StepId, r: ThoughtReframingResponse): boolean {
  if (step === 'situation') return hasWords(r.situation);
  if (step === 'automatic_thought') return hasWords(r.automaticThought);
  if (step === 'emotions') return r.selectedEmotions.length >= 1;
  if (step === 'balanced_thought') return hasWords(r.balancedThought, true);
  return true;
}
