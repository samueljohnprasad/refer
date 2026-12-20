// ponytail: the two believability steps (.agents/thought-reframing.html `sliderStep`): what you thought, Happi's question, the thought as
// weather in the middle, a big readout, ten cells under a slider. The second rating starts at the first and keeps where you began visible.
import React from 'react';
import { View, Text } from 'react-native';
import { PrototypeSlider } from '@/src/components/exercise/PrototypeSlider';
import { Sky } from '@/src/domains/thoughtCatcher/ui/presentation/components/Sky';
import { StepTitle } from '@/src/exercises/thoughtReframing/customStepShared';
import { TRSaidBubble } from '@/src/exercises/thoughtReframing/TRSaidBubble';
import type { ThoughtReframingResponse } from '@/src/types/exerciseFlow';

const WORD = (v: number): string => (v === 0 ? 'Not at all' : v <= 3 ? 'A little' : v <= 6 ? 'Partly' : v <= 9 ? 'Mostly' : 'Completely');

const COPY = {
  intensity: { title: 'How true does it feel right now?', sub: 'Your gut answer. There is no right number.' },
  re_evaluate: { title: 'And how true does it feel now?', sub: 'Same thought, after weighing it. Any answer is fine.' },
} as const;

function compare(before: number, after: number): string {
  const d = before - after;
  return d > 0 ? `Lighter than before: ${before} to ${after}.` : d === 0 ? `Same as before: ${after}.` : `Heavier than before: ${before} to ${after}.`;
}

export interface BeliefStepProps {
  kind: keyof typeof COPY;
  response: ThoughtReframingResponse;
  onUpdate: (partial: Partial<ThoughtReframingResponse>) => void;
}

export function BeliefStep({ kind, response, onUpdate }: BeliefStepProps): React.JSX.Element {
  const second = kind === 're_evaluate';
  const before = response.intensity;
  // the after-rating starts at the before-rating, so moving nothing reads as "same", never as a made-up improvement
  const value = second ? (response.postIntensity ?? before) : before;
  const { title, sub } = COPY[kind];
  return (
    <View className="flex-1">
      <TRSaidBubble text={response.automaticThought} />
      {/* `.fill` is a flex column, so `.me` mb 16 and `.ask` mt 16 do not collapse here: 32 apart */}
      <StepTitle title={title} subtitle={sub} first />
      <View className="min-h-[140px] flex-1 items-center justify-center overflow-hidden">
        <View className="w-full max-w-[240px]"><Sky f={value / 10} /></View>
      </View>
      <View className="pt-6">
        <View className="mb-2 mt-4 flex-row items-baseline gap-2" accessibilityElementsHidden>
          {/* `.read b`: 56 / .9. iOS clips a glyph that rises above its line box, so draw on the font's own 68 and pull the box back to 50.4 with the margins */}
          <Text className="font-fredoka-semibold text-[56px] leading-17 text-happy-label" style={{ letterSpacing: -1.12, fontVariant: ['tabular-nums'], marginVertical: -8.8 }}>{value}</Text>
          <Text className="text-t-lead font-nunito-bold leading-7.25 text-happy-label-2">/10</Text>
          <Text className="ml-auto text-t-lead font-nunito-extrabold leading-7.25 text-happy-label">{WORD(value)}</Text>
        </View>
        <PrototypeSlider
          value={value}
          label={title}
          valueText={WORD(value)}
          onChange={(v) => onUpdate({ [second ? 'postIntensity' : 'intensity']: v })}
        >
          {Array.from({ length: 10 }, (_, i) => (
            <View key={i} className="flex-1">
              <View
                className="flex-1 rounded-lg"
                style={i < value
                  ? { backgroundColor: '#5f7f58', boxShadow: 'inset 0 -4px 0 #29452a' }
                  : { backgroundColor: '#f7f7f7', boxShadow: 'inset 0 0 0 2px #e5e5e5' }}
              />
              {second && i === before - 1 ? (
                <View className="absolute self-center" style={{ top: -10, borderWidth: 6, borderColor: 'transparent', borderTopColor: '#e09a24' }} />
              ) : null}
            </View>
          ))}
        </PrototypeSlider>
        <View className="mt-2 flex-row justify-between" accessibilityElementsHidden>
          <Text className="text-t-foot font-nunito-bold leading-[18.85px] text-happy-label-2">Not true</Text>
          <Text className="text-t-foot font-nunito-bold leading-[18.85px] text-happy-label-2">Completely true</Text>
        </View>
        {second ? (
          <Text className={`mt-2 min-h-[17.55px] text-t-foot font-nunito-semibold leading-[18.85px] ${before - value > 0 ? 'text-happy-accent' : 'text-happy-label-3'}`} accessibilityLiveRegion="polite">
            {compare(before, value)}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
