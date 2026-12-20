// ponytail: prototype `.scr>*` entrance: each block rises 12px while fading in, 360 ms --open, staggered 40 ms by position
// (children 6+ share 200 ms). Reduced motion = a 200 ms fade only, no travel. Plays on mount, so each step re-mounted by
// the container replays it. HatchScaffold wraps its direct children in this; use it directly only for blocks outside.
import React, { useMemo } from 'react';
import Animated, { FadeIn, ReduceMotion, withDelay, withTiming } from 'react-native-reanimated';
import type { StyleProp, ViewStyle } from 'react-native';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { OPEN } from '../theme/motion';

const STAGGER_MS = [0, 40, 80, 120, 160, 200] as const;

function riseIn(delay: number) {
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ translateY: 12 }] },
      animations: {
        opacity: withDelay(delay, withTiming(1, { duration: 360, easing: OPEN })),
        transform: [{ translateY: withDelay(delay, withTiming(0, { duration: 360, easing: OPEN })) }],
      },
    };
  };
}

export interface RiseProps {
  /** zero-based position among its siblings */
  n?: number;
  className?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export function Rise({ n = 0, className, style, children }: RiseProps): React.JSX.Element {
  const { reducedMotion } = useHatchFlow();
  const entering = useMemo(
    // Never: Reanimated would otherwise skip the 200 ms fade itself under Reduce Motion; the prototype keeps it
    () => (reducedMotion ? FadeIn.duration(200).reduceMotion(ReduceMotion.Never) : riseIn(STAGGER_MS[Math.min(n, 5)])),
    [reducedMotion, n],
  );
  return <Animated.View entering={entering} className={className} style={style}>{children}</Animated.View>;
}
