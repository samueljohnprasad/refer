// home.html `SHEETS.calm` and `.cbar`: the bar fills over 60 s; Reduce Motion leaves it empty.
// RN does not collapse margins: the lede's bottom 16 and the bar's top 24 are one 24, the bar's bottom 8 and the
// button's top 12 are one 12.
import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Button } from '@/src/components/ui/Button';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

export function CalmBody({ onDone }: { onDone: () => void }): React.JSX.Element {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduced) { p.value = 0; return; }
    p.value = withTiming(1, { duration: 60_000, easing: Easing.linear });
    return () => cancelAnimation(p);
  }, [reduced, p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <>
      <Text className="mt-2 text-t-body font-nunito-medium text-happy-label-2">
        Put the phone down if you like. Breathe in slowly, then let it out. There is nothing to get right.
      </Text>
      <View accessible={false} importantForAccessibility="no-hide-descendants" className="mt-6 h-2 overflow-hidden rounded-sm bg-happy-surface-2">
        <Animated.View className="h-full bg-happy-ink" style={fill} />
      </View>
      <View className="mt-3"><Button label="I’m done" size="lg" onPress={onDone} /></View>
    </>
  );
}
