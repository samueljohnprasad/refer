// ponytail: H10 (CAP-9) a short Today list built from the H6 answer, "Go home" ends the tour. The card lands with the spring
// `deck` (the prototype's `.s-h10 .today` replaces the generic rise), so this screen runs the scaffold flush and lays out its own
// scroll. Skipped: the 4 px blur on the card's first frames (RN's `filter: blur` is Android-only).
import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion, withTiming } from 'react-native-reanimated';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import BeginButton from '@/src/components/BeginButton';
import { HatchStage } from '../primitives/HatchStage';
import { Rise } from '../primitives/Rise';
import { HatchScaffold } from '../shell/HatchScaffold';
import { SPRING } from '../theme/motion';
import { TodayCard } from './TodayCard';

function deckIn() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ translateY: 40 }, { scale: 0.92 }] },
    animations: {
      opacity: withTiming(1, { duration: 500, easing: SPRING }),
      transform: [{ translateY: withTiming(0, { duration: 500, easing: SPRING }) }, { scale: withTiming(1, { duration: 500, easing: SPRING }) }],
    },
  };
}

export function H10TodayScreen(): React.JSX.Element {
  const { state: { user, focus }, go, reducedMotion } = useHatchFlow();
  const entering = useMemo(() => (reducedMotion ? FadeIn.duration(200).reduceMotion(ReduceMotion.Never) : deckIn), [reducedMotion]);
  return (
    <HatchScaffold flush right="help" backdrop={<HatchStage bleed />} footer={<BeginButton name="Go home" onPress={() => go('h11')} />}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }} showsVerticalScrollIndicator={false} alwaysBounceVertical={false}>
        <Animated.View entering={entering} className="mt-[130px]">
          <TodayCard user={user} focus={focus} />
        </Animated.View>
        <Rise n={1}>
          {/* frosted pill: the line sits over the grove's bamboo stalks */}
          <View className="mt-4 self-center px-3.5 py-1.5 rounded-pill" style={{ backgroundColor: 'rgba(255,255,255,0.85)' }}>
            <Text className="font-body text-t-body font-bold text-center text-happy-label-2">10 more energy to the first adventure.</Text>
          </View>
        </Rise>
      </ScrollView>
    </HatchScaffold>
  );
}
