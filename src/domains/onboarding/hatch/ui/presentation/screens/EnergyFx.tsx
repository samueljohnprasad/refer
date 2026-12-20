// ponytail: H8's two one-shot effects, drawn in a full-screen overlay (prototype `.flybolt` and `burstAt()`).
// FlyBolt: the bolt leaves Happi's chest, arcs up 60 px and lands on the bar in 600 ms. The prototype uses WAAPI, whose
// `easing` shapes the whole run (not each keyframe), so one eased progress drives a piecewise path at offsets 0 / .35 / 1.
// EnergyBurst: a ring plus six dots where the bolt lands (.55 s / .6 s, --open); dots 1, 3, 5 are white with an energy rim.
import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { BOLT } from '../art/icons';
import { SvgIcon } from '../primitives/SvgIcon';
import { OPEN } from '../theme/motion';

export interface Pt { x: number; y: number }
const FLY_EASE = Easing.bezier(0.5, 0, 0.4, 1);
export const FLY_MS = 600;
/** `.flybolt` drop-shadow(0 4px 8px rgba(242,163,58,.5)); iOS shadowRadius is half the CSS blur (Android draws none) */
const BOLT_GLOW = { shadowColor: '#f2a33a', shadowOpacity: 0.5, shadowRadius: 4, shadowOffset: { width: 0, height: 4 } } as const;

/** `from` / `to` are the bolt's top-left (34 px box) in overlay coordinates */
export function FlyBolt({ from, to }: { from: Pt; to: Pt }): React.JSX.Element {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withTiming(1, { duration: FLY_MS, easing: FLY_EASE }); }, [p]);
  const style = useAnimatedStyle(() => {
    const q = p.value;
    if (q < 0.35) {
      const u = q / 0.35;
      return { opacity: u, transform: [{ translateX: from.x + 30 * u }, { translateY: from.y - 60 * u }, { scale: 0.3 + 0.9 * u }] };
    }
    const u = (q - 0.35) / 0.65;
    return {
      opacity: 1,
      transform: [
        { translateX: from.x + 30 + (to.x - from.x - 30) * u },
        { translateY: from.y - 60 + (to.y - from.y + 60) * u },
        { scale: 1.2 - 0.5 * u },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: 34, height: 34, ...BOLT_GLOW }, style]}>
      <SvgIcon xml={BOLT} size={34} />
    </Animated.View>
  );
}

const DOTS: ReadonlyArray<readonly [number, number]> = [[-30, -26], [28, -30], [-40, 6], [40, 2], [-8, -42], [14, -40]];

function Ring(): React.JSX.Element {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withTiming(1, { duration: 550, easing: OPEN }); }, [p]);
  const style = useAnimatedStyle(() => ({ opacity: 1 - p.value, transform: [{ scale: 0.2 + 1.5 * p.value }] }));
  return (
    <Animated.View
      style={[{ position: 'absolute', width: 46, height: 46, marginLeft: -23, marginTop: -23, borderRadius: 23, borderWidth: 3, borderColor: C.sun }, style]}
    />
  );
}

function Dot({ dx, dy, white }: { dx: number; dy: number; white: boolean }): React.JSX.Element {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withTiming(1, { duration: 600, easing: OPEN }); }, [p]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - p.value,
    transform: [{ translateX: dx * p.value }, { translateY: dy * p.value }, { scale: 0.3 + 0.7 * p.value }],
  }));
  return (
    <Animated.View
      style={[
        { position: 'absolute', width: 8, height: 8, marginLeft: -4, marginTop: -4, borderRadius: 4 },
        white ? { backgroundColor: '#ffffff', borderWidth: 1.5, borderColor: C.sun } : { backgroundColor: C.sun },
        style,
      ]}
    />
  );
}

/** centred on (x, y) in overlay coordinates; the caller unmounts it after ~700 ms */
export function EnergyBurst({ x, y }: Pt): React.JSX.Element {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x, top: y }}>
      <Ring />
      {DOTS.map(([dx, dy], i) => <Dot key={i} dx={dx} dy={dy} white={i % 2 === 0} />)}
    </View>
  );
}
