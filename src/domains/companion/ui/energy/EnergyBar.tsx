// home.html `.nbar`: a 16 pt pill on surface-2 with an inset shadow; the fill is the energy gradient with marching
// stripes and a 4 pt highlight, easing to its new width on the spring and giving the bar a scaleY bump (`.hit`).
import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { MarchingStripes } from './MarchingStripes';

const SPRING = Easing.bezier(0.34, 1.56, 0.64, 1);

export function EnergyBar({ value, label }: { value: number; label: string }): React.JSX.Element {
  const reduced = useReducedMotion();
  const fill = useSharedValue(value);
  const hit = useSharedValue(1);
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    fill.value = withTiming(value, { duration: reduced ? 0 : 700, easing: SPRING });
    if (!reduced) hit.value = withSequence(withTiming(1.25, { duration: 160 }), withTiming(1, { duration: 240 }));
  }, [value, reduced, fill, hit]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));
  const barStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: hit.value }] }));
  return (
    <Animated.View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      className="mt-3 h-4 overflow-hidden rounded-pill bg-happy-surface-2"
      style={[{ boxShadow: 'inset 0 1px 2px rgba(20,36,20,0.08)' }, barStyle]}
    >
      <Animated.View className="absolute bottom-0 left-0 top-0 overflow-hidden rounded-pill" style={fillStyle}>
        <LinearGradient colors={[HOME_COLORS.energy, HOME_COLORS.energy2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        <MarchingStripes />
        <View className="absolute left-2 right-2 top-[3px] h-1 rounded-[2px] bg-white/40" />
      </Animated.View>
    </Animated.View>
  );
}
