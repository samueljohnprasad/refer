// ponytail: JSX only. Shared by Home's ToneCard and the Settings tone picker so the two options' copy and
// layout are written once (pattern of ThoughtCatcherView's trap chips).
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { Tone } from '../../../data/prefs';

export interface ToneOptionsProps {
  current: Tone;
  onPick: (tone: Tone) => void;
}

const TONES: readonly Tone[] = ['gentle', 'plain'];

export function ToneOptions({ current, onPick }: ToneOptionsProps): React.JSX.Element {
  const { t } = useTranslation('home');
  return (
    <View className="gap-3" accessibilityRole="radiogroup">
      {TONES.map((tone) => {
        const on = current === tone;
        return (
          <Pressable
            key={tone}
            onPress={() => onPick(tone)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityHint={on ? t('tone.a11ySelected') : undefined}
            className="rounded-2xl p-4"
            style={{ backgroundColor: on ? '#eef3ea' : '#f7f7f7', borderWidth: 2, borderColor: on ? '#5f7f58' : 'transparent' }}
          >
            <Text className="text-t-body font-bold text-happy-label">{t(`tone.${tone}`)}</Text>
            <Text className="mt-1 text-t-foot text-happy-label-2">{t(`tone.${tone}Body`)}</Text>
            <Text className="mt-2 text-t-sub italic text-happy-label-2">“{t(`tone.${tone}Sample`)}”</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
