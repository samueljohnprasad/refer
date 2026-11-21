// ponytail: exact S Home scene matching .agents/home.html's <section class="scene"> —
// scene art background, Happi (scene viewBox) with speech bubble, and floating progress ring badge.
import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { HappiStage } from '@/src/domains/onboarding/ui/presentation/components/HappiStage';
import { useHappiGuideMotion } from '@/src/domains/onboarding/ui/containers/useHappiGuideMotion';
import type { ActingPose } from '@/src/domains/onboarding/ui/containers/happiPoses';
import { sayIn } from '@/src/domains/onboarding/ui/presentation/animations';
import { SceneArtSvg } from '../components/SceneArtSvg';
import { ProgressRing } from '../components/ProgressRing';
import { WEEKLY_GOAL } from '@/src/domains/home/data/reflectionsStorage';

export interface HomeSceneHeaderProps {
  night: boolean;
  pose: ActingPose;
  say: string;
  lifetimeCount?: number;
  weeklyCount?: number;
  onHelpPress?: () => void;
  onAccountPress?: () => void;
}

export function HomeSceneHeader({
  night,
  pose,
  say,
  lifetimeCount = 0,
  weeklyCount = 0,
}: HomeSceneHeaderProps): React.JSX.Element {
  const motion = useHappiGuideMotion();

  useEffect(() => {
    motion.setPose(pose);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pose]);

  return (
    <View className="relative h-[380px] overflow-hidden">
      <SceneArtSvg night={night} />

      {/* ponytail: progress ring chip floating in sky safely below native toolbar */}
      {lifetimeCount > 0 && (
        <View
          className={`absolute left-4 top-[104px] z-10 flex-row items-center gap-1.5 h-8 px-3 rounded-pill border shadow-sm ${
            night
              ? 'bg-[#1b2b1b]/90 border-white/10'
              : 'bg-white/95 border-black/[0.06]'
          }`}
        >
          <ProgressRing
            value={weeklyCount}
            goal={WEEKLY_GOAL}
            size={18}
            trackColor={night ? '#2e432e' : '#e4eee0'}
            valueColor={night ? '#8cb886' : '#44633f'}
          />
          <Text
            className="text-t-foot font-bold"
            style={{ color: night ? '#8cb886' : '#44633f' }}
          >
            {lifetimeCount}
          </Text>
        </View>
      )}

      <View className="absolute left-1/2 bottom-[38px] -translate-x-[58%] h-[64%] aspect-[220/246]">
        <HappiStage motion={motion} size="scene" width={220} />
      </View>

      <Animated.View
        key={say}
        entering={sayIn(900)}
        className="absolute right-4 top-[27%] max-w-[148px] px-3.5 py-2.5 rounded-2xl bg-white border-2 border-black/[0.08] border-b-4"
      >
        <Text className="font-display font-semibold text-t-sub leading-tight text-happy-label">
          {say}
        </Text>
      </Animated.View>
    </View>
  );
}
