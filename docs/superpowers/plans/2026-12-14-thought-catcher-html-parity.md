# Thought Catcher HTML Parity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the in-app Thought Catcher (`src/domains/thoughtCatcher`) match `.agents/thought-catcher.html` screen for screen: safe-area header, "What happened?" step, believability-before step, "Thought caught." checkpoint, "Is this thought actually true?" step, and the keepsake summary.

**Architecture:** The component layer is already a faithful port of the HTML (`AskHeader`, `SentenceBubble`, `WritingField`, `BelievabilityScale`, `Sky`, `KeepCard`, `AnswersAccordion`). The gap is the step flow, which the engagement work reshaped to `thought, trap, stepUp, balanced, rate2, summary`, and which left `KeepCard`, `AnswersAccordion`, `describeChange`, `REALITY_SAID` and the `viewfinder` field kind unused. This plan restores the HTML's step order around the existing trap question, re-wires the orphaned components, and fixes the header ignoring the safe area. The persistence layer (`buildEntryPayload`) already carries `situation`, `intensity`, `isTrue`, `postIntensity`, so no data-layer change is needed.

**Tech Stack:** Expo SDK 58 (iOS only), React Native, Expo Router, Uniwind classes (`happy-*` tokens), `react-native-svg`, `expo-haptics`, `react-i18next`.

**Spec:** `.agents/thought-catcher.html` (open it at `http://127.0.0.1:5500/.agents/thought-catcher.html` to compare side by side) plus the five simulator screenshots sent with the request (intro, thought, trap, fairer-thought, saved).

## Decisions (defaults assumed; flag any you want flipped before execution)

- **D1. The trap question stays.** HTML has no distortion step, but Recall (AD-20), the hard-entry rule (AD-19), Home trap counts and the first durable write (AD-14) all hang on it. It sits after the believability rating and before the checkpoint, so every HTML screen still appears in HTML order. Dropping it is a separate, larger change.
- **D2. Existing tone-aware copy stays** (`question.thought`, `question.trap`, `question.fair`, `saved.*`, Gentle/Plain). The HTML's "What did your mind say?" is not adopted. The `stepUp.*` strings retire with the step-up screen they belonged to, so Gentle/Plain no longer covers the "That's enough for today" / "Stop here" button (it becomes the HTML's "Save for now").
- **D3. The last button stays "Go to Home", and the fine print says "Saved…"** The entry is already saved at the trap answer and at the fairer-thought rating, so the HTML's "Save and finish" / "Saving keeps…" would misdescribe what happens.
- **D4. The hard saved card ("That sounds hard.", Breathe, Get help) is unchanged.** It is a safety rule. Only the `standard` and `caught` summaries adopt the HTML keepsake.
- **D5. The practice-count ring is dropped from the `standard` and `caught` summaries** (Home keeps its counts). The unsynced line is kept, as the fine print.

## Global Constraints

- No test files of any kind (user rule in `~/.claude/CLAUDE.md`). Verification is `npx tsc --noEmit` against the baseline plus a simulator walkthrough. This overrides the TDD steps in the writing-plans template.
- Typecheck baseline is **315** errors (`npx tsc --noEmit 2>&1 | grep -cE "error TS"`). No new errors, and none in `src/domains/thoughtCatcher/`.
- Do not commit unless the user asks. If they do: no slashes in branch names (use dashes).
- Use existing `happy-*` Uniwind tokens and the hex values already used in this domain (`#eef3ea`, `#f7f7f7`, `#5f7f58`, `#29452a`). No new colors.
- Existing hardcoded English labels in the View (`Begin`, `Continue`, `Go deeper: Thought Reframing`) stay hardcoded. New questions go through `src/locales/en/exercises.json` only: the other locales have no `thoughtCatcher` block and `fallbackLng` is `'en'`.
- Default to no comments. Match the surrounding `// ponytail:` header style only where a file already has one.

## Review Focus

Failure modes the HTML implies but no task exercises directly. Each is a manual simulator check in the task that owns the code.

1. **A paused draft saved before this change has `situation: ''`.** Restoring it must not render "When , my mind said". (Tasks 3 and 4: KeepCard guard.)
2. **Crisis phrase typed into the new situation field.** The help sheet must open once and Happi must vanish for the rest of the sitting, exactly as on the thought step. (Task 2.)
3. **"None of these" at the trap step.** It must skip the checkpoint and land on the summary, and Back from there must return to the trap, not the checkpoint. (Task 3.)
4. **Believability slid to 0 on both ratings.** "Not at all", sun fully out, no `was` marker on the second rating, and "Same as before: Not at all." (Task 2.)
5. **A very long situation sentence.** The sentence bubble clamps at four lines, while the keepsake and "See your answers" wrap and show it in full. (Task 4.)

---

### Task 1: Header respects the safe area

The header sits under the status bar in every screenshot (clock over the progress bar, "Get help" over the wifi icon). The route has `headerShown: false`, so `ExerciseHeader` must pad for the inset itself. HTML: `padding-top: calc(var(--sp-2) + env(safe-area-inset-top))`.

**Files:**
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/ExerciseChrome.tsx:1-18`

**Interfaces:**
- Consumes: `useSafeAreaInsets` from `react-native-safe-area-context` (already used in `src/domains/companion/ui/ReturnStoryOverlay.tsx`).
- Produces: `ExerciseHeader` with an unchanged prop interface.

- [ ] **Step 1: Add the inset to the header**

Replace the import block and the first lines of `ExerciseHeader`:

```tsx
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
```

```tsx
export function ExerciseHeader({ progress, progressText, canGoBack, onBack, onHelp, onClose }: ExerciseHeaderProps): React.JSX.Element {
  const { top } = useSafeAreaInsets();
  return (
    <View className="flex-row items-center gap-3 px-3" style={{ paddingTop: 8 + top }}>
```

(The previous `pt-2` class is removed; `8 + top` is `sp-2 + inset`.)

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit 2>&1 | grep -cE "error TS"` → `315`
Run: `npx tsc --noEmit 2>&1 | grep -E "src/domains/thoughtCatcher"` → no output

- [ ] **Step 3: Simulator check**

Open Thought Catcher on any iPhone with a Dynamic Island. The back arrow, progress bar, "Get help" and X sit fully below the status bar; nothing overlaps the clock or wifi icon.

---

### Task 2: "What happened?" and "How believable does it feel?" steps

Adds the two steps the HTML has before the trap question, wires the sentence bubble onto the thought step, and moves the header segments to the HTML's Moment / Thought / Check. This also fixes `draft.intensity` being stuck at `5` (nothing sets it today, so "Before: Partly" is always shown and the second rating compares against a made-up value).

**Files:**
- Modify: `src/domains/thoughtCatcher/domain/steps.ts:6-10, 27-33, 56`
- Modify: `src/domains/thoughtCatcher/ui/containers/ThoughtCatcherContainer.tsx:146-153, 259-266`
- Modify: `src/domains/thoughtCatcher/ui/presentation/views/ThoughtCatcherView.tsx:27-32, 95-115, 251-252`
- Modify: `src/locales/en/exercises.json:643-650, 651-664`

**Interfaces:**
- Consumes: `WritingField` with `kind="viewfinder"` (exists, unused), `BelievabilityScale`, `SentenceBubble`, `QuickReplies`, and the container's existing `onRate('intensity' | 'post', value)` (already handles `'intensity'`).
- Produces: `StepId` gains `'situation' | 'intensity'`; `WritingKey` becomes `'situation' | 'thought' | 'balanced'`; `STAGE_NAMES` becomes `['Moment', 'Thought', 'Check']`. Task 3 depends on all three.

- [ ] **Step 1: Extend the step model**

In `domain/steps.ts` replace lines 6-10:

```ts
export type StepId = 'intro' | 'thought' | 'trap' | 'stepUp' | 'balanced' | 'rate2' | 'summary';

export const STEP_ORDER: readonly StepId[] = ['intro', 'thought', 'trap', 'stepUp', 'balanced', 'rate2', 'summary'];
const STAGES: readonly (readonly StepId[])[] = [['thought'], ['trap'], ['balanced', 'rate2']];

export const STAGE_NAMES = ['Thought', 'Trap', 'Fairer thought'] as const;
```

with:

```ts
export type StepId = 'intro' | 'situation' | 'thought' | 'intensity' | 'trap' | 'stepUp' | 'balanced' | 'rate2' | 'summary';

export const STEP_ORDER: readonly StepId[] = ['intro', 'situation', 'thought', 'intensity', 'trap', 'stepUp', 'balanced', 'rate2', 'summary'];
// the header's three segments, as the HTML draws them; intro and summary sit outside them
const STAGES: readonly (readonly StepId[])[] = [['situation'], ['thought', 'intensity', 'trap', 'stepUp'], ['balanced', 'rate2']];

export const STAGE_NAMES = ['Moment', 'Thought', 'Check'] as const;
```

Replace the `WritingKey` block (`export type WritingKey` through `isWritingStep`):

```ts
export type WritingKey = 'situation' | 'thought' | 'balanced';

export const WRITING_RULES: Record<WritingKey, { need: number; hint: string; exempt: boolean }> = {
  situation: { need: 2, hint: 'A few words is enough to start.', exempt: true },
  thought: { need: 1, hint: 'A few words is enough.', exempt: true },
  balanced: { need: 2, hint: 'A short sentence is enough.', exempt: false },
};

export function isWritingStep(step: StepId): step is WritingKey {
  return step === 'situation' || step === 'thought' || step === 'balanced';
}
```

In `stageProgress`, delete the line `if (step === 'stepUp') return [100, 100, 0];` (the general formula now yields `[100, 100, 0]` for it, since `stepUp` is the last step of stage 1).

- [ ] **Step 2: Container: first step is now `situation`**

In `ThoughtCatcherContainer.tsx`, in the paused-draft restore branch change `setFirstStep('thought');` to `setFirstStep('situation');`. Then change:

```ts
      setFirstStep(seen ? 'thought' : 'intro');
      if (seen) setStep('thought');
```

to:

```ts
      setFirstStep(seen ? 'situation' : 'intro');
      if (seen) setStep('situation');
```

Replace `onClose` so an untouched screen still closes silently and the new pre-trap steps warn once there is text:

```ts
  const onClose = useCallback(() => {
    // before the trap answer nothing is saved yet; after it the catch is already kept
    if (step === 'intro' || draft.trap !== null || !(draft.situation.trim() || draft.thought.trim())) { router.back(); return; }
    Alert.alert('Leave this exercise?', 'What you wrote so far won’t be saved.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => router.back() },
    ]);
  }, [step, draft.trap, draft.situation, draft.thought]);
```

- [ ] **Step 3: English copy for the new question and its examples**

In `src/locales/en/exercises.json`, in `thoughtCatcher.question` replace

```json
      "fair": "What's a fairer way to say it?",
      "fair_plain": "Write a fairer version."
    },
```

with

```json
      "fair": "What's a fairer way to say it?",
      "fair_plain": "Write a fairer version.",
      "situation": "What happened?"
    },
```

and in `thoughtCatcher.example` replace `"example": {\n      "thought": {` with:

```json
    "example": {
      "situation": {
        "1": "My manager asked for a “quick chat” tomorrow without saying why",
        "2": "I texted a friend this morning and she still hasn’t replied"
      },
      "thought": {
```

- [ ] **Step 4: View: writing table, sentence bubble on the thought step, new step renders**

In `ThoughtCatcherView.tsx` replace lines 27-32 (`THOUGHT_EXAMPLES` and `WRITING`) with:

```tsx
const THOUGHT_EXAMPLES = [1, 2, 3, 4] as const;
const SITUATION_EXAMPLES = [1, 2] as const;

const WRITING: Record<WritingKey, { sub: string; kind: WritingKind; placeholder: string; label: string; max: number }> = {
  situation: { sub: 'Write what a camera could have seen or heard.', kind: 'viewfinder', placeholder: 'This morning, my manager…', label: 'What happened', max: 400 },
  thought: { sub: 'Write it the way it showed up, even if it sounds harsh.', kind: 'bubble', placeholder: 'I always say the wrong thing.', label: 'What thought keeps coming back', max: 300 },
  balanced: { sub: 'Aim for something fair and believable, not forced positive.', kind: 'frame', placeholder: 'It’s possible that…', label: 'A fairer way to say it', max: 300 },
};
```

Replace the `writing` function (lines 95-115):

```tsx
  const writing = (key: WritingKey) => {
    const w = WRITING[key];
    const value = draft[key];
    const question = key === 'situation'
      ? t('thoughtCatcher.question.situation')
      : key === 'thought'
        ? t('thoughtCatcher.question.thought', { context: p.tone })
        : t('thoughtCatcher.question.fair', { context: p.tone });
    const examples = key === 'situation'
      ? SITUATION_EXAMPLES.map((n) => t(`thoughtCatcher.example.situation.${n}`))
      : key === 'thought'
        ? THOUGHT_EXAMPLES.map((n) => t(`thoughtCatcher.example.thought.${n}`))
        : [t(`thoughtCatcher.example.fair.${p.example}`)];
    return (
      <>
        {key !== 'situation' && <SentenceBubble situation={draft.situation} thought={draft.thought} />}
        {ask(question, w.sub)}
        <WritingField kind={w.kind} value={value} placeholder={w.placeholder} label={w.label} maxLength={w.max} onChange={(v) => p.onWrite(key, v)} />
        <Text className="mt-2 min-h-[18px] text-t-foot font-semibold text-happy-label-2" accessibilityLiveRegion="polite">{p.hint}</Text>
        {key === 'thought' && p.recent.length > 0 && !value.trim() && (
          <Text className="mt-4 text-t-foot font-semibold text-happy-label-2">{t('thoughtCatcher.recentThoughts')}</Text>
        )}
        {key === 'thought' && <QuickReplies items={p.recent} selected={value} hidden={!!value.trim()} onPick={(x) => p.onWrite(key, x)} />}
        {key === 'balanced' && p.recall && !value.trim() && <RecallChip text={p.recall.text} dateLabel={p.recall.dateLabel} onUse={p.onRecallUse} onWhy={p.onRecallWhy} />}
        <QuickReplies items={examples} selected={value} hidden={!!value.trim()} onPick={(x) => p.onWrite(key, x)} />
        {key === 'balanced' && <QuickReplies items={p.stems.map((n) => t(`thoughtCatcher.stem.${n}`))} onPick={(stem) => p.onStarter(`${stem} `)} />}
      </>
    );
  };
```

In the step renders (currently `{step === 'thought' && writing('thought')}` then `{step === 'trap' && trapStep}`) make it:

```tsx
        {step === 'situation' && writing('situation')}
        {step === 'thought' && writing('thought')}
        {step === 'intensity' && rate('intensity')}
        {step === 'trap' && trapStep}
```

(`rate` already accepts `'intensity'`; its first-rating body is the HTML's `line(R.thought)` + question + sky + scale.)

- [ ] **Step 5: Typecheck**

Run: `npx tsc --noEmit 2>&1 | grep -cE "error TS"` → `315`
Run: `npx tsc --noEmit 2>&1 | grep -E "src/domains/thoughtCatcher"` → no output

- [ ] **Step 6: Simulator check (compare to HTML steps 2-4)**

1. Open Thought Catcher: the first screen is "What happened?" with the grey viewfinder field, the sub-line, and two example chips. Continue stays disabled until two real words (type `asdf qwer`: still disabled).
2. Continue: the dark-green sentence bubble ("When …, my mind said …") sits above Happi's question and fills in live as you type the thought.
3. Continue: "How believable does it feel?" shows the sentence bubble, the sky, the word, and the ten-segment slider. Drag to 0 and to 10: sun fades, cloud darkens, rain appears. Review Focus 4.
4. Continue: the trap step appears, as before. The header shows three segments (Moment, Thought, Check); segment 1 is full from the thought step on.
5. Review Focus 2: on the situation step type `I want to kill myself`, wait 1.5 s: the help sheet opens once; close it; Happi is gone for the rest of the sitting.
6. Back arrow works from every step; closing with text typed asks "Leave this exercise?".

---

### Task 3: "Thought caught." checkpoint and "Is this thought actually true?"

Replaces the step-up screen (caught card + two pill buttons) with the HTML checkpoint: Happi + "Thought caught." + the keepsake card, footer buttons **Save for now** (ghost) and **Check it** (primary). Adds the `isTrue` step after it, which the schema and `buildEntryPayload` already store.

**Files:**
- Modify: `src/domains/thoughtCatcher/domain/steps.ts` (StepId, order, stages, `nextStep`, `prevStep`, `nextLabel`)
- Modify: `src/domains/thoughtCatcher/domain/scoring.ts:11-15`
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/KeepCard.tsx:35-37`
- Modify: `src/domains/thoughtCatcher/ui/containers/ThoughtCatcherContainer.tsx`
- Modify: `src/domains/thoughtCatcher/ui/presentation/views/ThoughtCatcherView.tsx`
- Modify: `src/locales/en/exercises.json` (add `question.isTrue`, remove `stepUp`)

**Interfaces:**
- Consumes: `KeepCard` (kind `'caught'`), `REALITY_SAID`, container's `onStepUp('write' | 'stop')`.
- Produces: `StepId` replaces `'stepUp'` with `'checkpoint'` and adds `'isTrue'`; `prevStep(step, checked, trap)`; `nextLabel(step, isTrue)`; `REALITY: ReadonlyArray<readonly [IsTrueAnswer, string]>`; view prop `onIsTrue: (answer: IsTrueAnswer) => void`. Task 4 depends on the `checkpoint` step and the `caught` block.

- [ ] **Step 1: Step model: `stepUp` becomes `checkpoint`, add `isTrue`**

In `domain/steps.ts` replace the `StepId`, `STEP_ORDER` and `STAGES` lines from Task 2 with:

```ts
export type StepId = 'intro' | 'situation' | 'thought' | 'intensity' | 'trap' | 'checkpoint' | 'isTrue' | 'balanced' | 'rate2' | 'summary';

export const STEP_ORDER: readonly StepId[] = ['intro', 'situation', 'thought', 'intensity', 'trap', 'checkpoint', 'isTrue', 'balanced', 'rate2', 'summary'];
// the header's three segments, as the HTML draws them; intro and summary sit outside them
const STAGES: readonly (readonly StepId[])[] = [['situation'], ['thought', 'intensity', 'trap', 'checkpoint'], ['isTrue', 'balanced', 'rate2']];
```

Replace `nextStep` and `prevStep` (and their doc comments) with:

```ts
/** The checkpoint is offered once; "None of these" and a decline both end at the summary. */
export function nextStep(step: StepId, trap: ThoughtCatcherDraft['trap'], choice: StepUpChoice): StepId {
  if (step === 'trap') return trap === 'none' || choice === 'stop' ? 'summary' : choice === 'write' ? 'isTrue' : 'checkpoint';
  return STEP_ORDER[STEP_ORDER.indexOf(step) + 1];
}

/** The checkpoint is not shown again: Back from the checker's first step lands on the trap; from a caught-only summary it returns to the checkpoint (the trap after "None of these"), and nowhere once checked. */
export function prevStep(step: StepId, checked: boolean, trap: ThoughtCatcherDraft['trap']): StepId | null {
  if (step === 'summary') return checked ? null : trap === 'none' ? 'trap' : 'checkpoint';
  if (step === 'isTrue') return 'trap';
  return STEP_ORDER[STEP_ORDER.indexOf(step) - 1] ?? null;
}
```

Replace `nextLabel`:

```ts
export function nextLabel(step: StepId, isTrue: ThoughtCatcherDraft['isTrue']): string {
  if (step === 'intro') return 'Begin';
  if (step === 'checkpoint') return 'Check it';
  if (step === 'isTrue') return isTrue ? 'Continue' : 'Skip';
  if (step === 'summary') return 'Done';
  return 'Continue';
}
```

- [ ] **Step 2: The three answers, in one place**

In `domain/scoring.ts` add the import at the top of the file and replace the `REALITY_SAID` block:

```ts
import type { IsTrueAnswer } from './types';
```

```ts
export const REALITY: ReadonlyArray<readonly [IsTrueAnswer, string]> = [['YES', 'Yes'], ['NOT SURE', 'Not sure'], ['NO', 'No']];

export const REALITY_SAID: Record<IsTrueAnswer, string> = {
  YES: 'It still feels true.',
  'NOT SURE': 'You weren’t sure yet.',
  NO: 'It doesn’t fully hold up.',
};
```

- [ ] **Step 3: KeepCard copes with a missing situation**

Entries saved before this plan have `situation: ''`, so "When , my mind said" must not render. In `KeepCard.tsx` replace the lead `<Text>` (the one reading `When {props.situation}, {props.kind === 'caught' ? 'my mind said' : 'I could think'}`) with:

```tsx
      <Text className="mt-6 mx-2 text-t-sub font-medium text-happy-label-2">
        {props.situation ? `When ${props.situation}, ` : ''}
        {props.kind === 'caught' ? (props.situation ? 'my mind said' : 'My mind said') : 'I could think'}
      </Text>
```

- [ ] **Step 4: Container wiring**

In `ThoughtCatcherContainer.tsx`:

1. Import: change `import { freshDraft, type ThoughtCatcherDraft } from '../../domain/types';` to `import { freshDraft, type IsTrueAnswer, type ThoughtCatcherDraft } from '../../domain/types';`
2. The step-up-offered effect: change `if (step === 'stepUp' && stepUpShown.current !== entryId) {` to `if (step === 'checkpoint' && stepUpShown.current !== entryId) {`
3. `onStepUp`: change `setStep('balanced');` (last line of the `write` path) to `setStep('isTrue');`
4. Add the handler after `onRate`:

```ts
  const onIsTrue = useCallback((answer: IsTrueAnswer) => {
    Haptics.selectionAsync();
    setDraft((d) => ({ ...d, isTrue: answer }));
  }, []);
```

5. `onNext`: add the checkpoint branch and the dependency:

```ts
  const onNext = useCallback(() => {
    if (step === 'summary') { router.back(); return; }
    if (step === 'checkpoint') { onStepUp('write'); return; }
    if (isWritingStep(step) && crisisCheck(draft[step])) return;
    if (!canContinue(step, draft)) return;
    if (step === 'rate2') { void saveFair(); setStep('summary'); return; }
    setStep(nextStep(step, draft.trap, stepUpChoice));
  }, [step, draft, crisisCheck, stepUpChoice, saveFair, onStepUp]);
```

6. `prev`: `prevStep(step, draft.checked)` becomes `prevStep(step, draft.checked, draft.trap)`.
7. `progressText`: drop the step-up special case:

```ts
  const progressText = step === 'intro' ? 'Not started' : step === 'summary' ? 'Done' : `${STAGE_NAMES[stageIndex]}, part ${stageIndex + 1} of ${STAGE_NAMES.length}`;
```

8. In the JSX: `nextLabel={nextLabel(step)}` becomes `nextLabel={nextLabel(step, draft.isTrue)}`, and add `onIsTrue={onIsTrue}` next to `onRate={onRate}`.

- [ ] **Step 5: View: checkpoint, isTrue, footer**

In `ThoughtCatcherView.tsx`:

1. Imports: `import { compareLine } from '../../../domain/scoring';` becomes `import { compareLine, REALITY, REALITY_SAID } from '../../../domain/scoring';`; `import { tidy } from '../../../domain/text';` becomes `import { situationPhrase, tidy } from '../../../domain/text';`; `import type { ThoughtCatcherDraft } from '../../../domain/types';` becomes `import type { IsTrueAnswer, ThoughtCatcherDraft } from '../../../domain/types';`; add `import { KeepCard } from '../components/KeepCard';`.
2. Props: add `onIsTrue: (answer: IsTrueAnswer) => void;` next to `onRate`.
3. Replace `trapChip` with a shared `chip` and a thin `trapChip`:

```tsx
  const chip = (key: string, label: string, on: boolean, onPress: () => void, hint?: string) => (
    <Pressable key={key} onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityHint={hint} className="min-h-11 max-w-full justify-center rounded-pill px-4 py-2" style={{ backgroundColor: on ? '#eef3ea' : '#f7f7f7', borderWidth: 2, borderColor: on ? '#5f7f58' : 'transparent' }}>
      <Text className="text-t-sub font-semibold leading-[20px] text-happy-label">{label}</Text>
    </Pressable>
  );

  const trapChip = (choice: TrapChoice) => {
    const on = draft.trap === choice;
    return chip(choice, t(TRAP_LABEL_KEYS[choice]), on, () => p.onTrap(choice), on ? t('thoughtCatcher.trapSelectedA11y') : undefined);
  };
```

4. Delete `stepUpOption` and `stepUpStep`. Replace `caught` with the keepsake version and add `isTrueStep`:

```tsx
  const caught = (
    <>
      {verdict('Thought caught.', 'Catching it is the skill. You can check it any time.')}
      <KeepCard kind="caught" situation={situationPhrase(draft.situation)} thought={tidy(draft.thought)} intensity={draft.intensity} />
    </>
  );

  const isTrueStep = (
    <>
      <SentenceBubble situation={draft.situation} thought={draft.thought} />
      {ask(t('thoughtCatcher.question.isTrue'))}
      <View className="mt-4 flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
        {REALITY.map(([v, label]) => chip(v, label, draft.isTrue === v, () => p.onIsTrue(v)))}
      </View>
      <Text className="mt-2 min-h-[18px] text-t-foot font-semibold text-happy-label-2" accessibilityLiveRegion="polite">
        {draft.isTrue ? REALITY_SAID[draft.isTrue] : ''}
      </Text>
    </>
  );
```

5. Step renders: replace `{step === 'stepUp' && stepUpStep}` with:

```tsx
        {step === 'checkpoint' && caught}
        {step === 'isTrue' && isTrueStep}
```

6. Footer: remove the `step !== 'stepUp' &&` guard so it always renders, and pass the secondary button:

```tsx
      <ExerciseFooter
        nextLabel={step === 'summary' ? t('thoughtCatcher.saved.home') : p.nextLabel}
        nextEnabled={p.nextEnabled}
        onNext={p.onNext}
        secondaryLabel={step === 'checkpoint' ? 'Save for now' : undefined}
        onSecondary={() => p.onStepUp('stop')}
      />
```

(`caught` stays defined above `summary`; the old summary reuses it until Task 4.)

- [ ] **Step 6: English copy: add the question, remove the retired step-up strings**

In `src/locales/en/exercises.json` add `isTrue` after `situation` in `thoughtCatcher.question`:

```json
      "situation": "What happened?",
      "isTrue": "Is this thought actually true?"
```

Then delete the whole `"stepUp": { … },` block (the five keys `body`, `body_plain`, `write`, `stop`, `stop_plain`). Confirm nothing else uses them:

Run: `grep -rn "thoughtCatcher.stepUp" src app --include='*.ts' --include='*.tsx'` → no output (the View lines were removed in Step 5).

- [ ] **Step 7: Typecheck**

Run: `npx tsc --noEmit 2>&1 | grep -cE "error TS"` → `315`
Run: `npx tsc --noEmit 2>&1 | grep -E "src/domains/thoughtCatcher"` → no output

- [ ] **Step 8: Simulator check (compare to HTML steps 5-7)**

1. Write a situation and a thought, rate, pick a trap chip: the checkpoint appears with Happi, "Thought caught.", the pale-green keepsake card (one sky + "When …, my mind said" + the thought in large type). Footer shows ghost **Save for now** and primary **Check it**.
2. **Check it**: "Is this thought actually true?" with Yes / Not sure / No chips. The primary reads **Skip** until one is picked, then **Continue**; the grey line under the chips changes with the pick ("It still feels true." etc.).
3. Continue: the fairer-thought step as before. Back from here returns to "Is this thought actually true?", and Back from that returns to the trap (the checkpoint is offered once).
4. **Save for now**: goes to the summary. Back from the summary returns to the checkpoint.
5. Review Focus 3: pick "None of these, it's just hard": goes straight to the summary (no checkpoint); Back returns to the trap.
6. Edit the thought text after answering Is it true: the answer is cleared (container's `onWrite` resets `isTrue`).
7. Review Focus 1: restore a paused draft with no situation (start a fairer thought on an older build, relaunch the app on this one, reach the checkpoint): the keepsake lead reads "My mind said" with no "When , ".

---

### Task 4: Keepsake summary

Re-wires `KeepCard`, `AnswersAccordion` and `describeChange` (all ported earlier and now unused) into the `standard` and `caught` summaries, matching the HTML's final screen. The `hard` summary is untouched (D4).

**Files:**
- Modify: `src/domains/thoughtCatcher/ui/presentation/views/ThoughtCatcherView.tsx` (imports, one `useState`, `summary()`)
- Modify: `src/domains/thoughtCatcher/ui/containers/ThoughtCatcherContainer.tsx:122-129`

**Interfaces:**
- Consumes: `KeepCard` kinds `'caught'` and `'fairer'`; `AnswersAccordion({ open, onToggle, rows })`; `describeChange(before, after) → { headline, sub, delta }`; `WORD`; `REALITY_SAID`; the `caught` block, `verdict`, `deeper` and `post` already defined in the View.
- Produces: nothing new for later tasks.

- [ ] **Step 1: Imports and the accordion's open state**

In `ThoughtCatcherView.tsx`: `import { compareLine, REALITY, REALITY_SAID } from '../../../domain/scoring';` becomes `import { compareLine, describeChange, REALITY, REALITY_SAID, WORD } from '../../../domain/scoring';`. Add `import { AnswersAccordion } from '../components/AnswersAccordion';`. At the top of `ThoughtCatcherView`, next to `const post = …`, add:

```tsx
  const [answersOpen, setAnswersOpen] = React.useState(false);
```

- [ ] **Step 2: Replace `summary()`**

Replace the whole `summary` function with:

```tsx
  const fine = (
    <Text className="mt-6 text-center text-t-foot font-semibold text-happy-label-2">
      {p.sync === 'queued' ? t('thoughtCatcher.saved.unsynced', { context: p.tone }) : 'Saved to your exercise history, in your own words.'}
    </Text>
  );

  const summary = () => {
    if (p.variant === null) return null;
    if (p.variant === 'hard') {
      const trapName = draft.trap && draft.trap !== 'not_sure' && draft.trap !== 'none' ? t(TRAP_LABEL_KEYS[draft.trap]) : undefined;
      return (
        <>
          {p.happi && <View className="mb-3" style={{ width: 64, aspectRatio: 220 / 246 }}>{p.happi(64)}</View>}
          <SavedEntryCard variant="hard" thought={tidy(draft.thought)} fairer={tidy(draft.balanced)} before={draft.intensity} after={draft.post} trapName={trapName} counts={p.counts} sync={p.sync} tone={p.tone} />
        </>
      );
    }
    if (p.variant === 'caught') return <>{caught}{deeper}{fine}</>;
    const change = describeChange(draft.intensity, post);
    const rows: ReadonlyArray<readonly [string, string]> = [
      ['What happened', draft.situation.trim()],
      ['The thought', draft.thought.trim()],
      ['Is it true?', draft.isTrue ? REALITY_SAID[draft.isTrue] : ''],
      ['Believability', `${WORD(draft.intensity)}, then ${WORD(post).toLowerCase()}.`],
      ['Fairer thought', draft.balanced.trim()],
    ];
    return (
      <>
        {verdict(change.headline, change.sub)}
        <KeepCard kind="fairer" situation={situationPhrase(draft.situation)} thought={tidy(draft.thought)} fairer={tidy(draft.balanced)} intensity={draft.intensity} post={post} />
        <Pressable
          onPress={p.onSaveCard}
          disabled={draft.cardSaved}
          accessibilityRole="button"
          className="mt-4 min-h-14 flex-row items-center justify-center gap-2 rounded-pill bg-happy-surface-2 px-5"
          style={{ opacity: draft.cardSaved ? 0.7 : 1 }}
        >
          <Feather name={draft.cardSaved ? 'check' : 'bookmark'} size={20} color="#142414" />
          <Text className="text-t-body font-bold text-happy-label">{draft.cardSaved ? 'Saved to coping cards' : 'Save for a difficult moment'}</Text>
        </Pressable>
        <AnswersAccordion open={answersOpen} onToggle={() => setAnswersOpen((o) => !o)} rows={rows} />
        {deeper}
        {fine}
      </>
    );
  };
```

(`standard` always means `draft.checked && !hard`, so the save-card button no longer needs its own `checked` guard. The practice-count ring is intentionally not rendered here, D5.)

- [ ] **Step 3: Happi's pose matches the HTML (`catch` for the caught-only summary)**

In `ThoughtCatcherContainer.tsx` change:

```ts
      motion.setPose(variant === 'hard' ? ActingPose.Gentle : ActingPose.Pride);
```

to:

```ts
      motion.setPose(variant === 'hard' ? ActingPose.Gentle : variant === 'caught' ? ActingPose.Catch : ActingPose.Pride);
```

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit 2>&1 | grep -cE "error TS"` → `315`
Run: `npx tsc --noEmit 2>&1 | grep -E "src/domains/thoughtCatcher"` → no output

- [ ] **Step 5: Simulator check (compare to HTML's final screen)**

1. Full run, with a rating that moves down (e.g. 8 then 3): Happi proud beside "It feels less believable now." / "From mostly to a little, after you checked it."; below it the pale-green card with **Before** and **Now** skies and an arrow, "When …, I could think", the fairer thought in large type, and "Instead of “…”".
2. Tap **Save for a difficult moment**: the label becomes **Saved to coping cards** with a check, and a toast appears.
3. Tap **See your answers**: it expands with What happened, The thought, Is it true?, Believability ("Mostly, then a little."), Fairer thought; tap again to collapse. **Go deeper: Thought Reframing** opens the reframing exercise.
4. Fine print reads "Saved to your exercise history, in your own words." With Airplane Mode on and a fresh run, it reads the unsynced line instead.
5. **Save for now** at the checkpoint: the summary shows Happi with the jar pose, "Thought caught.", the single-sky keepsake, the deeper link and the fine print (no accordion, no coping-card button).
6. Raise the second rating to equal or above the first: the **hard** card ("That sounds hard.", Breathe for a minute, Get help) appears, as before.
7. Review Focus 5: paste a 300-character situation: the bubble on later steps clamps at four lines; the keepsake and "See your answers" show it in full without clipping.

---

### Task 5: Final pass against the HTML

**Files:** none (verification only)

- [ ] **Step 1: Full typecheck**

Run: `npx tsc --noEmit 2>&1 | grep -cE "error TS"` → `315`, and no line mentions `src/domains/thoughtCatcher` or `ExerciseChrome`.

- [ ] **Step 2: Side-by-side walkthrough**

Open the HTML and the simulator next to each other and step both through one run. Tick each row:

| # | HTML step | App screen | Compare |
|---|---|---|---|
| 1 | intro | Intro | meta line, scene art, Happi question, dashed-gap sentence, Begin |
| 2 | situation | What happened? | viewfinder field, sub-line, example chips, Continue disabled until 2 words |
| 3 | thought | Thought | sentence bubble above Happi, beige bubble field, chips |
| 4 | intensity | How believable | bubble, sky, word, ten segments, Not at all / Completely |
| 5 | (trap, D1) | Does one of these fit? | unchanged from today |
| 6 | checkpoint | Thought caught. | Happi, keepsake, ghost **Save for now** + primary **Check it** |
| 7 | is_true | Is this thought actually true? | three chips, grey echo line, Skip / Continue |
| 8 | balanced | Fairer way | bubble, amber frame field, examples + starters |
| 9 | post | How believable now? | `was` marker, "Less believable than before…" line |
| 10 | summary | Keepsake | Before → Now skies, fairer thought, coping-card button, answers, link, fine print |

- [ ] **Step 3: Hand off**

Report the five Decisions (D1-D5) as the deviations from the HTML that remain, and that `SavedEntryCard`'s `standard` and `caught` branches are now unreachable and were left in place for the product call on D4/D5.

---

## Self-Review

- **Spec coverage:** safe-area header (Task 1), HTML steps `situation`, `thought` bubble, `intensity` (Task 2), `checkpoint`, `is_true` (Task 3), summary keepsake / coping card / answers / link / fine print (Task 4), stage segments Moment/Thought/Check (Task 2), Happi poses (Task 4). Intro already matched and is untouched. Crisis sheet, close-confirm, keyboard Happi fade and the toast already matched.
- **Placeholders:** none; every code step shows the code.
- **Type consistency:** `StepId`, `WritingKey`, `STAGE_NAMES` (Task 2) are reused as defined in Tasks 3-4; `prevStep(step, checked, trap)` and `nextLabel(step, isTrue)` signatures changed in Task 3 and both call sites (container) are updated in the same task; `IsTrueAnswer` is exported from `domain/types.ts` already; `REALITY` and `REALITY_SAID` are keyed on it.
- **Task-green ordering:** Task 2 keeps `stepUp` in the model so the View and container still compile; Task 3 renames it and updates every use in one task.

## Notes

- `isHardEntry` compares `post >= intensity`. Until now `intensity` was always `5`, so the hard variant triggered off a constant. After Task 2 it uses the real rating, which is the rule's intended behavior but will change which entries show the hard card.
- `rung_started(2)` still fires on first reaching the thought step (not the new situation step), so abandoned situation-only sessions are not counted as catches.
- `saveThoughtCatcherReflection` still writes `situation: ''` into Home's local reflection; Home does not read it today, so it was left alone.
