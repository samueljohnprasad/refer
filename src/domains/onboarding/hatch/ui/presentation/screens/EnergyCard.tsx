// ponytail: prototype `.energy` card (H8): bolt chip, "1st adventure · n / 15" with a display-face count that pops on every step,
// and the striped bar. The caller owns the numbers: `fill` (0..1 share of the bar) eases on a spring, `hit` is the bar's scaleY bump.
import React from 'react';
import { Text, View, type HostInstance } from 'react-native';
import Animated, { Easing, useAnimatedStyle, withTiming, type SharedValue } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { ENERGY } from '../../../domain/hatch';
import { BOLT } from '../art/icons';
import { SvgIcon } from '../primitives/SvgIcon';
import { LIFT } from '../theme/eggTheme';
import { MarchingStripes } from './MarchingStripes';

const ENERGY_2 = '#f2a33a';
// prototype count pop: scale 1.35 -> 1 over 250 ms, cubic-bezier(.33,1,.68,1) (= ease-out cubic)
function popIn() {
  'worklet';
  return {
    initialValues: { transform: [{ scale: 1.35 }] },
    animations: { transform: [{ scale: withTiming(1, { duration: 250, easing: Easing.out(Easing.cubic) }) }] },
  };
}

export interface EnergyCardProps {
  /** the digit shown */
  count: number;
  /** pop the digit on change (off for the first paint) */
  pop: boolean;
  /** the screen-reader value of the bar (updates when the bolt lands) */
  ariaValue: number;
  /** 0..1 share of the bar, animated by the caller on a spring */
  fill: SharedValue<number>;
  hit: SharedValue<number>;
  barRef?: React.Ref<HostInstance>;
}

export function EnergyCard({ count, pop, ariaValue, fill, hit, barRef }: EnergyCardProps): React.JSX.Element {
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));
  const barStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: hit.value }] }));
  return (
    <View className="p-4 rounded-3xl" style={[{ backgroundColor: C.surface }, LIFT]}>
      <View className="flex-row items-center gap-2">
        <View className="w-[34px] h-[34px] rounded-xl items-center justify-center" style={{ backgroundColor: '#fff4d8' }}>
          <SvgIcon xml={BOLT} size={22} />
        </View>
        <View className="flex-1 flex-row items-baseline">
          <Text className="font-body text-t-sub font-extrabold text-happy-label">1st adventure · </Text>
          <Animated.Text key={count} entering={pop ? popIn : undefined} className="font-display font-semibold text-t-lead text-happy-label" style={{ fontVariant: ['tabular-nums'] }}>
            {count}
          </Animated.Text>
          <Text className="font-body text-t-sub font-extrabold text-happy-label"> / {ENERGY.max}</Text>
        </View>
      </View>
      <Animated.View
        ref={barRef}
        collapsable={false}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${ariaValue} of ${ENERGY.max} energy`}
        className="h-4 mt-3 rounded-pill overflow-hidden bg-happy-surface-2"
        style={[{ boxShadow: 'inset 0 1px 2px rgba(20,36,20,0.08)' }, barStyle]}
      >
        <Animated.View className="absolute left-0 top-0 bottom-0 rounded-pill overflow-hidden" style={fillStyle}>
          <LinearGradient colors={[C.sun, ENERGY_2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
          <MarchingStripes />
          <View className="absolute left-2 right-2 top-[3px] h-1 rounded-[2px]" style={{ backgroundColor: 'rgba(255,255,255,0.4)' }} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}
