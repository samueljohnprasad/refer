// ponytail: the wizard's step order, progress and validity rules — pure, matching thought-catcher.html's `steps`.
import { words } from './words';
import { withoutStarter } from './text';
import type { ThoughtCatcherDraft } from './types';

export type StepId = 'intro' | 'situation' | 'thought' | 'intensity' | 'checkpoint' | 'isTrue' | 'balanced' | 'rate2' | 'summary';

export const STEP_ORDER: readonly StepId[] = ['intro', 'situation', 'thought', 'intensity', 'checkpoint', 'isTrue', 'balanced', 'rate2', 'summary'];
// the header's three segments, as the HTML draws them; intro and summary sit outside them
const STAGES: readonly (readonly StepId[])[] = [['situation'], ['thought', 'intensity', 'checkpoint'], ['isTrue', 'balanced', 'rate2']];

export const STAGE_NAMES = ['Moment', 'Thought', 'Check'] as const;

export const nextStep = (step: StepId): StepId => STEP_ORDER[STEP_ORDER.indexOf(step) + 1];

/** Back is one step, except from a caught-only summary, which returns to the checkpoint rather than into the checker. */
export function prevStep(step: StepId, checked: boolean): StepId | null {
  if (step === 'summary' && !checked) return 'checkpoint';
  return STEP_ORDER[STEP_ORDER.indexOf(step) - 1] ?? null;
}

export type WritingKey = 'situation' | 'thought' | 'balanced';

export const WRITING_RULES: Record<WritingKey, { need: number; hint: string; exempt: boolean }> = {
  situation: { need: 2, hint: 'A few words is enough to start.', exempt: true },
  thought: { need: 1, hint: 'A few words is enough.', exempt: true },
  balanced: { need: 2, hint: 'A short sentence is enough.', exempt: false },
};

export function isWritingStep(step: StepId): step is WritingKey {
  return step === 'situation' || step === 'thought' || step === 'balanced';
}

export function writingIsValid(key: WritingKey, text: string): boolean {
  const rule = WRITING_RULES[key];
  return words(rule.exempt ? text : withoutStarter(text)) >= rule.need;
}

export function canContinue(step: StepId, draft: ThoughtCatcherDraft): boolean {
  return isWritingStep(step) ? writingIsValid(step, draft[step]) : true;
}

/** Index of the stage the step belongs to; the fair thought stage once the flow is past it. */
export function stageIndexOf(step: StepId): number {
  const i = STAGES.findIndex((s) => s.includes(step));
  return i === -1 ? STAGES.length - 1 : i;
}

/** Fill (0-100) of each stage segment. */
export function stageProgress(step: StepId, checked = false): number[] {
  if (step === 'intro') return [0, 0, 0];
  if (step === 'summary') return [100, 100, checked ? 100 : 0];
  const current = STAGES.findIndex((s) => s.includes(step));
  return STAGES.map((steps, g) => {
    if (current > g) return 100;
    if (current < g) return 0;
    return Math.round(((steps.indexOf(step) + 1) / steps.length) * 100);
  });
}

export function nextLabel(step: StepId, isTrue: ThoughtCatcherDraft['isTrue']): string {
  if (step === 'intro') return 'Begin';
  if (step === 'checkpoint') return 'Check it';
  if (step === 'isTrue') return isTrue ? 'Continue' : 'Skip';
  if (step === 'summary') return 'Save and finish';
  return 'Continue';
}
