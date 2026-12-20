// ponytail: the reminder preview on H11's stage (prototype `.note`): a frosted notification card from the app, "From {name}: One small
// thought, if you'd like." It drops in 400 ms after the screen lands (500 ms spring); under reduced motion it just appears.
// Reduce Transparency swaps the frost for solid white (prototype `prefers-reduced-transparency`).
import React, { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Image, StyleSheet, Text, View } from 'react-native';
import Animated, { withDelay, withTiming } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { SPRING } from '../theme/motion';

/* eslint-disable-next-line @typescript-eslint/no-require-imports */
const APP_ICON = require('@/assets/icons/icon-panda.png');

function dropIn() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ translateY: -18 }, { scale: 0.96 }] },
    animations: {
      opacity: withDelay(400, withTiming(1, { duration: 500, easing: SPRING })),
      transform: [{ translateY: withDelay(400, withTiming(0, { duration: 500, easing: SPRING })) }, { scale: withDelay(400, withTiming(1, { duration: 500, easing: SPRING })) }],
    },
  };
}

function useReduceTransparency(): boolean {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceTransparencyEnabled().then(setSolid);
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setSolid);
    return () => sub.remove();
  }, []);
  return solid;
}

export function NudgeNote({ name }: { name: string }): React.JSX.Element {
  const { reducedMotion } = useHatchFlow();
  const solid = useReduceTransparency();
  const { top } = useSafeAreaInsets(); // the stage bleeds under the status bar and the floating header
  const entering = useMemo(() => (reducedMotion ? undefined : dropIn), [reducedMotion]);
  const line = `From ${name}: One small thought, if you'd like.`;
  return (
    <Animated.View
      entering={entering}
      accessible
      accessibilityLabel={`Preview of the reminder. ${line}`}
      className="absolute left-3.5 right-3.5 z-[2] rounded-[18px]"
      style={{ top: top + 52, shadowColor: C.label, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 12 }}
    >
      <View className="rounded-[18px] overflow-hidden">
        {solid ? (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#ffffff' }]} />
        ) : (
          <>
            <BlurView intensity={50} tint="light" style={StyleSheet.absoluteFill} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.82)' }]} />
          </>
        )}
        <View className="flex-row items-start gap-2.5 p-3">
          <Image source={APP_ICON} accessible={false} style={{ width: 34, height: 34, borderRadius: 9 }} />
          <View className="flex-1 min-w-0">
            <View className="flex-row justify-between">
              <Text className="font-body text-t-foot font-extrabold text-happy-label">Happy</Text>
              <Text className="font-body text-t-foot font-semibold text-happy-label-3">now</Text>
            </View>
            <Text className="font-body text-t-sub font-semibold text-happy-label" style={{ lineHeight: 20 }}>{line}</Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}
