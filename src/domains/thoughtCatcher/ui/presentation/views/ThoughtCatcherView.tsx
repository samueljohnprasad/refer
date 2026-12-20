// ponytail: pure JSX for every step of .agents/thought-catcher.html — all state and handlers arrive as props
// from ThoughtCatcherContainer. Step order, copy and rules live in domain/.
import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ScopedTheme } from 'uniwind';
import { StatusBar } from 'expo-status-bar';
import { ExerciseArt } from '@/src/domains/exercises/ui/presentation/components/ExerciseArt';
import type { StepId, WritingKey } from '../../../domain/steps';
import type { IsTrueAnswer, ThoughtCatcherDraft } from '../../../domain/types';
import { BALANCED, compareLine, describeChange, REALITY, REALITY_SAID, SITUATIONS, STARTERS, THOUGHTS, WORD } from '../../../domain/scoring';
import { situationPhrase, tidy } from '../../../domain/text';
import { AnswersAccordion } from '../components/AnswersAccordion';
import { AskHeader } from '../components/AskHeader';
import { KeepCard } from '../components/KeepCard';
import { SentenceBubble } from '../components/SentenceBubble';
import { WritingField, type FieldRef, type WritingKind } from '../components/WritingField';
import { QuickReplies } from '../components/QuickReplies';
import { Chip } from '../components/Chip';
import { LineIcon } from '../components/LineIcon';
import { BelievabilityScale } from '../components/BelievabilityScale';
import { ExerciseHeader, ExerciseFooter, Toast, EXERCISE_EASE } from '../components/ExerciseChrome';
import { CrisisSheet } from '../components/CrisisSheet';

const WRITING: Record<WritingKey, { question: string; sub: string; kind: WritingKind; placeholder: string; label: string; max: number; samples: readonly string[] }> = {
  situation: { question: 'What happened?', sub: 'Write what a camera could have seen or heard.', kind: 'viewfinder', placeholder: 'This morning, my manager…', label: 'What happened', max: 400, samples: SITUATIONS },
  thought: { question: 'What did your mind say?', sub: 'Write it the way it showed up, even if it sounds harsh.', kind: 'bubble', placeholder: 'I always say the wrong thing.', label: 'What did your mind say', max: 300, samples: THOUGHTS },
  balanced: { question: 'What’s a fairer way to say it?', sub: 'Aim for something fair and believable, not forced positive.', kind: 'frame', placeholder: 'It’s possible that…', label: 'A fairer way to say it', max: 300, samples: BALANCED },
};

export interface ThoughtCatcherViewProps {
  step: StepId;
  draft: ThoughtCatcherDraft;
  progress: number[];
  progressText: string;
  canGoBack: boolean;
  nextLabel: string;
  nextEnabled: boolean;
  hint: string;
  typing: boolean;
  helpOpen: boolean;
  toast: string | null;
  /** Happi at the requested width; undefined once a crisis phrase has been seen */
  happi?: (width: number) => React.ReactNode;
  onBack: () => void;
  onNext: () => void;
  /** the checkpoint's "Save for now" */
  onSaveForNow: () => void;
  onHelp: () => void;
  onCloseHelp: () => void;
  onClose: () => void;
  onWrite: (key: WritingKey, value: string) => void;
  onStarter: (starter: string) => void;
  onRate: (key: 'intensity' | 'post', value: number) => void;
  onIsTrue: (answer: IsTrueAnswer) => void;
  onSaveCard: () => void;
  onGoDeeper: () => void;
}

export function ThoughtCatcherView(p: ThoughtCatcherViewProps): React.JSX.Element {
  const { step, draft } = p;
  const post = draft.post ?? draft.intensity;
  const [answersOpen, setAnswersOpen] = React.useState(false);
  const field: FieldRef = React.useRef(null);

  const ask = (q: string, sub?: string, width = 84) => (
    <AskHeader question={q} sub={sub} happi={p.happi?.(width)} happiHidden={p.typing} />
  );

  // a tapped sample fills the field and puts the cursor in it (`[data-use]` handler)
  const pick = (key: WritingKey, text: string) => { p.onWrite(key, text); field.current?.focus(); };

  const writing = (key: WritingKey) => {
    const w = WRITING[key];
    const value = draft[key];
    return (
      <>
        {key !== 'situation' && <SentenceBubble situation={draft.situation} thought={draft.thought} />}
        {ask(w.question, w.sub)}
        <WritingField inputRef={field} kind={w.kind} value={value} placeholder={w.placeholder} label={w.label} maxLength={w.max} onChange={(v) => p.onWrite(key, v)} />
        <Text className="mt-2 min-h-[18px] text-t-foot font-nunito-semibold text-happy-label-2" accessibilityLiveRegion="polite">{p.hint}</Text>
        <QuickReplies items={w.samples} selected={value} hidden={!!value.trim()} onPick={(x) => pick(key, x)} />
        {key === 'balanced' && <QuickReplies kind="answer" items={STARTERS} onPick={p.onStarter} />}
      </>
    );
  };

  const rate = (key: 'intensity' | 'post') => {
    const second = key === 'post';
    const q = second ? 'How believable does it feel now?' : 'How believable does it feel?';
    return (
      <View className="flex-1">
        {/* `.fill` is a flex column, so `.me` mb 16 and `.ask` mt 16 do not collapse here: 32 apart */}
        <View className="mb-4"><SentenceBubble situation={draft.situation} thought={second ? draft.balanced : draft.thought} lead={second ? 'I could think' : 'my mind said'} /></View>
        {ask(q, second ? 'Any answer is fine.' : undefined)}
        <BelievabilityScale
          value={second ? post : draft.intensity}
          was={second ? draft.intensity : undefined}
          label={q}
          note={second ? compareLine(draft.intensity, post) : undefined}
          onChange={(v) => p.onRate(key, v)}
        />
      </View>
    );
  };

  const verdict = (title: string, sub: string, width = 72) => (
    <View className="mb-4 flex-row items-center gap-3">
      {p.happi && <View style={{ width, aspectRatio: 220 / 246 }}>{p.happi(width)}</View>}
      <View className="flex-1">
        <Text accessibilityRole="header" className="text-t-h font-nunito-bold leading-[29px] text-happy-label" style={{ letterSpacing: -0.24 }}>{title}</Text>
        <Text className="mt-1 text-t-sub font-nunito-medium leading-[22px] text-happy-label-2">{sub}</Text>
      </View>
    </View>
  );

  const deeper = (
    <Pressable onPress={p.onGoDeeper} accessibilityRole="link" className="mt-2 min-h-11 flex-row items-center gap-1 self-start">
      <Text className="text-t-sub font-nunito-semibold text-happy-accent underline">Go deeper: Thought Reframing</Text>
      <LineIcon name="chevron" size={22} color="#44633f" />
    </Pressable>
  );

  const caught = (
    <>
      {verdict('Thought caught.', 'Catching it is the skill. You can check it any time.')}
      <KeepCard kind="caught" situation={situationPhrase(draft.situation)} thought={tidy(draft.thought)} intensity={draft.intensity} />
    </>
  );

  const isTrueStep = (
    <>
      <SentenceBubble situation={draft.situation} thought={draft.thought} />
      {ask('Is this thought actually true?')}
      <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
        {REALITY.map(([v, label]) => <Chip key={v} kind="answer" role="radio" label={label} on={draft.isTrue === v} onPress={() => p.onIsTrue(v)} />)}
      </View>
      <Text className="mt-2 min-h-[18px] text-t-foot font-nunito-semibold text-happy-label-2" accessibilityLiveRegion="polite">
        {draft.isTrue ? REALITY_SAID[draft.isTrue] : ''}
      </Text>
    </>
  );

  const fine = (
    <Text className="mt-6 text-center text-t-foot font-nunito-semibold text-happy-label-2">Saving keeps this in your exercise history, in your own words.</Text>
  );

  const summary = () => {
    if (!draft.checked) return <>{caught}{deeper}{fine}</>;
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
          className="mt-4 min-h-14 flex-row items-center justify-center gap-2 rounded-pill bg-happy-surface-2 px-6"
        >
          <LineIcon name={draft.cardSaved ? 'bookmarkCheck' : 'bookmarkPlus'} size={22} color="#142414" />
          <Text className="text-t-body font-nunito-bold text-happy-label">{draft.cardSaved ? 'Saved to coping cards' : 'Save for a difficult moment'}</Text>
        </Pressable>
        <AnswersAccordion open={answersOpen} onToggle={() => setAnswersOpen((o) => !o)} rows={rows} />
        {deeper}
        {fine}
      </>
    );
  };

  // the prototype is light-only (`color-scheme: light`) and hardcodes light surfaces, so the dark token set must not apply here
  return (
    <ScopedTheme theme="light">
    <View className="flex-1 bg-happy-bg">
      <StatusBar style="dark" />
      <ExerciseHeader progress={p.progress} progressText={p.progressText} canGoBack={p.canGoBack} onBack={p.onBack} onClose={p.onClose} />

      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Animated.View
          key={step}
          entering={FadeInDown.duration(280).easing(EXERCISE_EASE).withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] })}
          style={{ flexGrow: 1 }}
        >
          {step === 'intro' && (
            <>
              <Text className="mb-3 text-t-foot font-nunito-semibold text-happy-label-2">Thought Catcher · 3 to 5 min · private to you</Text>
              <View className="overflow-hidden rounded-3xl" style={{ backgroundColor: '#e6f0e2', aspectRatio: 4 / 3 }}>
                <ExerciseArt type="thought_catcher" />
              </View>
              {ask('Caught a stressful thought?')}
              <Text className="text-t-lead font-nunito-medium leading-[28px] text-happy-label-2">
                When <Text className="text-t-foot font-nunito-medium text-happy-label-3" style={{ textDecorationLine: 'underline', textDecorationStyle: 'dashed' }}>moment</Text>, my mind said <Text className="text-t-foot font-nunito-medium text-happy-label-3" style={{ textDecorationLine: 'underline', textDecorationStyle: 'dashed' }}>thought</Text>.
              </Text>
            </>
          )}
          {step === 'situation' && writing('situation')}
          {step === 'thought' && writing('thought')}
          {step === 'intensity' && rate('intensity')}
          {step === 'checkpoint' && caught}
          {step === 'isTrue' && isTrueStep}
          {step === 'balanced' && writing('balanced')}
          {step === 'rate2' && rate('post')}
          {step === 'summary' && summary()}
        </Animated.View>
      </ScrollView>

      <ExerciseFooter
        nextLabel={p.nextLabel}
        nextEnabled={p.nextEnabled}
        onNext={p.onNext}
        secondaryLabel={step === 'checkpoint' ? 'Save for now' : undefined}
        onSecondary={p.onSaveForNow}
      />
      <Toast message={p.toast} />
      <CrisisSheet visible={p.helpOpen} onClose={p.onCloseHelp} />
    </View>
    </ScopedTheme>
  );
}
