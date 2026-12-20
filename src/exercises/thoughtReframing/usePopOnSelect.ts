// ponytail: `.just` in .agents/thought-reframing.html — the tile you just picked pops (scale .6 → 1, fading in, on the spring curve).
// Only a pick pops: a tile that was already picked when the step opened stays still, and Reduce Motion turns it off.
import { useEffect, useRef } from 'react';
import { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

const SPRING = Easing.bezier(0.34, 1.56, 0.64, 1);

export function usePopOnSelect(selected: boolean, ms: number) {
  const reduced = useReducedMotion();
  const pop = useSharedValue(1);
  const was = useRef(selected);
  useEffect(() => {
    if (selected && !was.current && !reduced) {
      pop.value = 0.6;
      pop.value = withTiming(1, { duration: ms, easing: SPRING });
    }
    was.current = selected;
  }, [selected, reduced, ms, pop]);
  return useAnimatedStyle(() => ({ opacity: Math.min(1, (pop.value - 0.6) / 0.4), transform: [{ scale: pop.value }] }));
}
