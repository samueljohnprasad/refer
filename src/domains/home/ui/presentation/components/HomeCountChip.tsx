// The lifetime count and weekly ring chip (.agents/home.html `.count`), shared by both heroes so it is drawn once.
import React from 'react';
import { Text, useColorScheme, View } from 'react-native';
import { WEEKLY_GOAL } from '@/src/domains/home/data/reflectionsStorage';
import { ProgressRing } from './ProgressRing';

const LOOK = {
  day: { chip: 'border bg-white/95 border-black/[0.06] shadow-sm', track: '#e4eee0', value: '#44633f' },
  night: { chip: 'border bg-[#1b2b1b]/90 border-white/10 shadow-sm', track: '#2e432e', value: '#8cb886' },
  // the Den hero (home.html `.count`): a flat tint pill, the same at every time of day; the tint swaps in OS dark
  // appearance but `happy-accent` does not, so there the number takes `happy-label` and the ring the night pair
  tint: { chip: 'bg-happy-tint', track: '#e4eee0', value: '#44633f' },
} as const;

export interface HomeCountChipProps {
  night: boolean;
  lifetimeCount: number;
  weeklyCount: number;
  look?: 'scene' | 'tint';
}

export function HomeCountChip({ night, lifetimeCount, weeklyCount, look: variant = 'scene' }: HomeCountChipProps): React.JSX.Element {
  const dark = useColorScheme() === 'dark';
  const tint = variant === 'tint';
  const look = LOOK[tint ? 'tint' : night ? 'night' : 'day'];
  const ring = tint && dark ? LOOK.night : look;
  return (
    <View className={`flex-row items-center gap-1.5 h-8 px-3 rounded-pill ${look.chip}`}>
      <ProgressRing value={weeklyCount} goal={WEEKLY_GOAL} size={18} trackColor={ring.track} valueColor={ring.value} />
      <Text className={tint ? 'text-t-foot font-nunito-bold text-happy-accent dark:text-happy-label' : 'text-t-foot font-nunito-bold'} style={tint ? undefined : { color: look.value }}>
        {lifetimeCount}
      </Text>
    </View>
  );
}
