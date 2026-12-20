// ponytail: the summary (.agents/thought-reframing.html `summary`): an honest verdict, the keepsake (Before → Now weather and the fairer
// thought above the one it replaces), then the record folded away under "See your answers".
import React from 'react';
import { View, Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { AnswersAccordion } from '@/src/domains/thoughtCatcher/ui/presentation/components/AnswersAccordion';
import { POP } from '@/src/domains/thoughtCatcher/ui/presentation/components/KeepCard';
import { LineIcon } from '@/src/domains/thoughtCatcher/ui/presentation/components/LineIcon';
import { Sky } from '@/src/domains/thoughtCatcher/ui/presentation/components/Sky';
import { TRStone, type TRFactKind } from '@/src/exercises/thoughtReframing/TRFactList';
import { getVerdict } from '@/src/exercises/thoughtReframing/ThoughtReframingSummary';
import { hasWords } from '@/src/exercises/thoughtReframing/trWriting';
import { COGNITIVE_DISTORTIONS } from '@/src/screens/ThoughtReframingScreen/data/cognitiveDistortions';
import { EMOTION_OPTIONS } from '@/src/screens/ThoughtReframingScreen/data/emotions';
import type { ThoughtReframingResponse } from '@/src/types/exerciseFlow';

function Figure({ label, value }: { label: string; value: number }): React.JSX.Element {
  return (
    <View className="flex-1" accessible accessibilityLabel={`${label}: ${value} out of 10`}>
      <Sky f={value / 10} />
      <View className="flex-row items-baseline justify-center gap-2 px-1 pt-1" accessibilityElementsHidden>
        <Text className="text-t-foot font-nunito-bold leading-[18.85px] text-happy-label-2">{label}</Text>
        <Text className="font-fredoka-semibold text-t-h leading-[34.8px] text-happy-label">{value}</Text>
      </View>
    </View>
  );
}

const answer = (s: string): React.ReactNode =>
  s ? <Text className="text-t-sub font-nunito-semibold leading-[21px] text-happy-label">{s}</Text> : '';

const facts = (items: readonly string[], kind: TRFactKind): React.ReactNode =>
  items.length ? (
    <View className="gap-1">
      {items.map((t, i) => (
        <View key={`${i}-${t}`} className="flex-row items-start gap-2">
          <View className="mt-[5px]"><TRStone kind={kind} /></View>
          <Text className="flex-1 text-t-sub font-nunito-semibold leading-[21px] text-happy-label">{t}</Text>
        </View>
      ))}
    </View>
  ) : '';

export function SummaryStep({ response: r }: { response: ThoughtReframingResponse }): React.JSX.Element {
  const [open, setOpen] = React.useState(false);
  const post = r.postIntensity ?? r.intensity;
  const { title, line } = getVerdict(r.intensity, post, r.evidenceFor.length + r.evidenceAgainst.length > 0);
  const hasRf = hasWords(r.balancedThought, true);
  const thought = r.automaticThought.trim();
  const label = (name: string): string => EMOTION_OPTIONS.find((o) => o.name === name)?.label ?? name;
  const rows: ReadonlyArray<readonly [string, React.ReactNode]> = [
    ['What happened', answer(r.situation.trim())],
    ['The thought', answer(thought)],
    ['Feelings', answer(r.selectedEmotions.map((e) => label(e.name)).join(', '))],
    ['Patterns', answer(r.selectedDistortions.map((k) => COGNITIVE_DISTORTIONS.find((d) => d.key === k)?.label ?? k).join(', '))],
    ['Backs it up', facts(r.evidenceFor, 'for')],
    ['Goes against it', facts(r.evidenceAgainst, 'against')],
  ];
  return (
    <View>
      <View className="mb-4">
        <Text accessibilityRole="header" className="font-fredoka-semibold text-t-h leading-[27.6px] text-happy-label" style={{ letterSpacing: -0.24 }}>{title}</Text>
        <Text className="mt-2 text-t-sub font-nunito-semibold leading-[21.75px] text-happy-label-2">{line}</Text>
      </View>
      <Animated.View entering={POP} className="rounded-3xl px-3 pt-3 pb-6" style={{ backgroundColor: '#f6ecd8' }} accessibilityLabel="Your reframe">
        <View className="flex-row items-center gap-1">
          <Figure label="Before" value={r.intensity} />
          <LineIcon name="arrow" size={20} color="#4b4b4b" />
          <Figure label="Now" value={post} />
        </View>
        <Text className="mx-2 mt-6 text-t-foot font-nunito-bold leading-[18.85px] text-happy-label-2">{hasRf ? 'A fairer way to see it' : 'Your fairer version'}</Text>
        {hasRf ? (
          <Text className="mx-2 mt-1 font-fredoka-semibold text-t-title leading-[32.2px] text-happy-label" style={{ letterSpacing: -0.28 }}>{r.balancedThought.trim()}</Text>
        ) : (
          <Text className="mx-2 mt-1 text-t-body font-nunito-bold leading-[24.65px] text-happy-label-2">Not written yet. You can add it with “Edit answers”.</Text>
        )}
        {thought ? <Text className="mx-2 mt-3 text-t-sub font-nunito-semibold leading-[21.75px] text-happy-label-2">Instead of: “{thought}”</Text> : null}
      </Animated.View>
      <AnswersAccordion heavy open={open} onToggle={() => setOpen((o) => !o)} rows={rows} />
      <Text className="mt-6 text-center text-t-foot font-nunito-semibold leading-[18.85px] text-happy-label-2">Saving keeps this in your exercise history, in your own words.</Text>
    </View>
  );
}
