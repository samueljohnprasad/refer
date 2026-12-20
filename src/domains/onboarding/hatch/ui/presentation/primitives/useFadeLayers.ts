// ponytail: the prototype tweens `--egg` over 300 ms --open, but a gradient/SVG colour cannot be tweened natively, so each new colour
// is a layer that fades in over the stack; once a layer is fully opaque the layers beneath it are dropped. Picking again mid-fade just
// stacks another layer: nothing already on screen ever snaps. Used by the egg wash (HatchBackground) and the H2 pedestal (EggRing).
import { useCallback, useEffect, useRef, useState } from 'react';
import { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { OPEN } from '../theme/motion';

export interface FadeLayer { id: number; color: string }

export function useFadeLayers(color: string): { layers: FadeLayer[]; dropBelow: (id: number) => void } {
  const nextId = useRef(1);
  const [layers, setLayers] = useState<FadeLayer[]>([{ id: 0, color }]);
  useEffect(() => {
    setLayers((ls) => (ls[ls.length - 1].color === color ? ls : [...ls, { id: nextId.current++, color }]));
  }, [color]);
  const dropBelow = useCallback((id: number): void => {
    setLayers((ls) => ls.slice(Math.max(0, ls.findIndex((l) => l.id === id))));
  }, []);
  return { layers, dropBelow };
}

/** opacity style of one layer: the base layer (`instant`) is opaque at once, the rest fade in and then report `onOpaque` */
export function useLayerFade(id: number, instant: boolean, onOpaque: (id: number) => void): ReturnType<typeof useAnimatedStyle> {
  const opacity = useSharedValue(instant ? 1 : 0);
  useEffect(() => {
    if (instant) return;
    // Never: the prototype keeps the --egg transition under Reduce Motion
    opacity.value = withTiming(1, { duration: 300, easing: OPEN, reduceMotion: ReduceMotion.Never }, (finished) => {
      if (finished) scheduleOnRN(onOpaque, id);
    });
  }, [id, instant, onOpaque, opacity]);
  return useAnimatedStyle(() => ({ opacity: opacity.value }));
}
