// ponytail: prototype `.scr.s-h1>h1,.lede { animation: write .5s var(--open) both }`: the line is revealed left to right by a growing
// clip (-2% overshoot) while fading .2 -> 1. RN has no clip-path, so a left-anchored overflow box grows inside a fixed, centred box of
// the line's own measured width (so the revealed text never drifts as the clip grows).
// Reduced motion: the screen-level 200 ms fade instead.
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { OPEN } from '../theme/motion';

/** the clip stretches 10% above/below the line box so ascenders and descenders are never cut */
const BLEED = 6;

export interface WriteInProps { delay: number; children: React.ReactNode }

export function WriteIn({ delay, children }: WriteInProps): React.JSX.Element {
  const { reducedMotion } = useHatchFlow();
  const [width, setWidth] = useState<number | null>(null);
  const p = useSharedValue(0);

  useEffect(() => {
    if (width !== null && !reducedMotion) p.value = withDelay(delay, withTiming(1, { duration: 500, easing: OPEN }));
  }, [width, reducedMotion, delay, p]);

  // the measured width can be fractional: a hair of slack keeps Android from wrapping the last word
  const box = Math.ceil(width ?? 0) + 1;
  const clip = useAnimatedStyle(() => ({ width: box * 1.02 * p.value, opacity: 0.2 + 0.8 * p.value }));

  if (reducedMotion) return <Animated.View entering={FadeIn.duration(200).reduceMotion(ReduceMotion.Never)} className="self-center">{children}</Animated.View>;
  // first pass lays the line out invisibly just to learn its width
  if (width === null) {
    return <View className="self-center opacity-0" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>{children}</View>;
  }
  return (
    <View className="self-center" style={{ width: box }}>
      <Animated.View style={[{ alignSelf: 'flex-start', overflow: 'hidden', paddingVertical: BLEED, marginVertical: -BLEED }, clip]}>
        <View style={{ width: box }}>{children}</View>
      </Animated.View>
    </View>
  );
}
