// ponytail: JSX only. Home's once-shown tone card (AD-17's toneCard flag); no shadow, like SavedEntryCard.
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ToneOptions } from '@/src/domains/exercises/ui/presentation/components/ToneOptions';
import type { Tone } from '@/src/domains/exercises/data/prefs';

export interface ToneCardProps {
  current: Tone;
  onPick: (tone: Tone) => void;
  onKeep: () => void;
}

export function ToneCard({ current, onPick, onKeep }: ToneCardProps): React.JSX.Element {
  const { t } = useTranslation('home');
  return (
    <View className="mt-6 rounded-3xl bg-happy-surface-2 p-4">
      <Text accessibilityRole="header" className="text-t-body font-nunito-bold text-happy-label">{t('tone.title')}</Text>
      <Text className="font-body mt-1 text-t-foot text-happy-label-2">{t('tone.subtitle')}</Text>
      <View className="mt-4">
        <ToneOptions current={current} onPick={onPick} />
      </View>
      <Pressable onPress={onKeep} accessibilityRole="button" className="mt-3 min-h-11 items-center justify-center">
        <Text className="text-t-sub font-nunito-semibold text-happy-accent underline">{t('tone.keep')}</Text>
      </Pressable>
    </View>
  );
}
