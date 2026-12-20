// home.html `.track`: a 44 pt lane with a 14 pt rail, the filled stretch (green gradient, marching stripes) reaching Happi's
// face chip, four legs marked by 1.5 pt white ticks, and a gift at the far end. Happi strides (a 640 ms lift and tilt).
// The lane is invisible until measured, so a trip already under way never shows Happi at the start for a frame.
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { HOME_COLORS, LIFT_BOX_SHADOW } from '@/src/components/ui/happy-home/homeColors';
import { FaceMark, GiftIcon } from '@/src/components/ui/happy-home/homeIcons';
import { HAPPY_COLORS } from '@/lib/tokens';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { MarchingStripes } from './MarchingStripes';

const CHIP = 44;

export function TripRail({ progress }: { progress: number }): React.JSX.Element {
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const p = useSharedValue(progress);
  const stride = useSharedValue(0);
  const span = Math.max(0, width - CHIP);

  useEffect(() => {
    p.value = withTiming(progress, { duration: reduced ? 0 : 1000, easing: Easing.linear });
  }, [progress, reduced, p]);
  useEffect(() => {
    if (reduced) return;
    stride.value = withRepeat(withTiming(1, { duration: 640, easing: Easing.inOut(Easing.ease) }), -1, true);
    return () => cancelAnimation(stride);
  }, [reduced, stride]);

  const meStyle = useAnimatedStyle(() => ({ transform: [{ translateX: span * p.value }] }));
  const fillStyle = useAnimatedStyle(() => ({ width: CHIP / 2 + span * p.value }));
  const strideStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -2 * stride.value }, { rotate: `${4 * stride.value}deg` }] }));

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Happi is on the way"
      className="mt-3 h-11"
      style={{ opacity: width > 0 ? 1 : 0 }}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
    >
      <View className="absolute left-0 right-0 top-[15px] h-3.5 overflow-hidden rounded-pill" style={{ backgroundColor: HOME_COLORS.rail, boxShadow: 'inset 0 1px 2px rgba(20,36,20,0.08)' }}>
        <Animated.View className="absolute bottom-0 left-0 top-0 overflow-hidden rounded-pill" style={fillStyle}>
          <LinearGradient colors={[HOME_COLORS.railFrom, HAPPY_COLORS.ink]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
          <MarchingStripes />
        </Animated.View>
        {[1, 2, 3, 4].map((k) => (
          <View key={k} className="absolute bottom-0 top-0 bg-white" style={{ left: CHIP / 2 + (span * k) / 4 - 1.5, width: 1.5 }} />
        ))}
      </View>
      <View
        className="absolute right-0 top-0 h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: HAPPY_COLORS.tint, boxShadow: `inset 0 0 0 2px ${HOME_COLORS.railGoalRing}` }}
      >
        <GiftIcon />
      </View>
      <Animated.View
        className="absolute left-0 top-0 z-10 h-11 w-11 items-center justify-center rounded-full bg-white"
        style={[meStyle, { boxShadow: `0 0 0 3px ${HOME_COLORS.railMeRing}, ${LIFT_BOX_SHADOW}` }]}
      >
        <Animated.View style={strideStyle}><FaceMark /></Animated.View>
      </Animated.View>
    </View>
  );
}
