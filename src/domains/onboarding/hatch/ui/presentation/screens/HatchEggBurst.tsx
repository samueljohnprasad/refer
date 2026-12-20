// ponytail: the egg of H3 (CSS 164-175, 180-181; eggSplit() JS 462-466): wobbles twice (.4 s each), shakes five times from .8 s, crouches
// at 1.16 s while a crack draws from .8 s, then at 1.4 s the two shell halves fly off. The prototype animates `g` elements inside one svg
// (user units, origins at the halves' fill boxes); here each half is its own view, so every distance is user units * 1.68 (168 px / 100).
// Reduced motion: the final frame has no egg (halves opacity 0, crack 0), so nothing renders.
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing, cubicBezier, useAnimatedProps, useSharedValue, withDelay, withTiming,
} from 'react-native-reanimated';
import Svg, { Path, SvgXml } from 'react-native-svg';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { EGG_VIEWBOX, ZIG, eggBodyXml } from '../art/eggArt';

const W = 168;
const K = W / 100;
const H = 124 * K;
const FILL = StyleSheet.absoluteFill;
const ZIG_REVERSED = ZIG.split(' ').reduce<string[]>((a, v, i, l) => (i % 2 ? a : [`${l[i]} ${l[i + 1]}`, ...a]), []).join(' ');
const CRACK = `M${ZIG.split(' ').reduce<string[]>((a, v, i, l) => (i % 2 ? a : [...a, `${v} ${l[i + 1]}`]), []).join(' L')}M46 55L49 46M70 56L72 48`;

const half = (id: string, points: string, c: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${EGG_VIEWBOX}"><defs><clipPath id="${id}"><polygon points="${points}"/></clipPath></defs><g clip-path="url(#${id})">${eggBodyXml(c)}</g></svg>`;

const IDENT = [{ translateX: 0 }, { translateY: 0 }, { rotate: '0deg' }];
const OFF_EASE = cubicBezier(0.4, 0, 0.7, 0.2) as unknown as string;
const FLY = { animationDuration: '600ms', animationDelay: '1400ms', animationTimingFunction: OFF_EASE, animationFillMode: 'both' } as const;
const OFF_TOP = {
  ...FLY,
  animationName: {
    '0%': { opacity: 1, transform: IDENT },
    '30%': { opacity: 1, transform: [{ translateX: -4 * K }, { translateY: -22 * K }, { rotate: '-14deg' }] },
    '100%': { opacity: 0, transform: [{ translateX: -56 * K }, { translateY: 60 * K }, { rotate: '-80deg' }] },
  },
} as const;
const OFF_BOT = {
  ...FLY,
  animationName: {
    '0%': { opacity: 1, transform: IDENT },
    '100%': { opacity: 0, transform: [{ translateX: 34 * K }, { translateY: 40 * K }, { rotate: '24deg' }] },
  },
} as const;

const WOBBLE = {
  animationName: {
    from: { transform: [{ rotate: '0deg' }] }, '25%': { transform: [{ rotate: '-9deg' }] },
    '75%': { transform: [{ rotate: '8deg' }] }, to: { transform: [{ rotate: '0deg' }] },
  },
  animationDuration: '400ms', animationIterationCount: 2, animationTimingFunction: 'ease-in-out',
} as const;
const SHAKE = {
  animationName: {
    from: { transform: [{ translateX: 0 }] }, '25%': { transform: [{ translateX: -2 }] },
    '75%': { transform: [{ translateX: 2 }] }, to: { transform: [{ translateX: 0 }] },
  },
  animationDuration: '120ms', animationDelay: '800ms', animationIterationCount: 5, animationTimingFunction: 'linear',
} as const;
const CROUCH = {
  animationName: { from: { transform: [{ scaleX: 1 }, { scaleY: 1 }] }, to: { transform: [{ scaleX: 1.08 }, { scaleY: 0.9 }] } },
  animationDuration: '220ms', animationDelay: '1160ms', animationTimingFunction: 'ease-in', animationFillMode: 'both',
} as const;

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** `.crack`: stroke-dashoffset 130 -> 0 over .6 s from .8 s (ease-out), then opacity 1 -> 0 over .1 s at 1.4 s (ease) */
function Crack(): React.JSX.Element {
  const draw = useSharedValue(0);
  const o = useSharedValue(1);
  useEffect(() => {
    draw.value = withDelay(800, withTiming(1, { duration: 600, easing: Easing.bezier(0, 0, 0.58, 1) }));
    o.value = withDelay(1400, withTiming(0, { duration: 100, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }));
  }, [draw, o]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: 130 * (1 - draw.value), opacity: o.value }));
  return (
    <Svg width={W} height={H} viewBox={EGG_VIEWBOX} style={FILL} pointerEvents="none">
      <AnimatedPath
        d={CRACK} fill="none" stroke={C.label} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray="130" animatedProps={props}
      />
    </Svg>
  );
}

export function HatchEggBurst({ c, still }: { c: string; still: boolean }): React.JSX.Element | null {
  if (still) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: '50%', marginLeft: -W / 2, bottom: 112, width: W, height: H, transformOrigin: '50% 96%' }, WOBBLE]}
    >
      <Animated.View style={[FILL, SHAKE]}>
        <Animated.View
          style={[FILL, { transformOrigin: '50% 96%', shadowColor: C.label, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 6 }, CROUCH]}
        >
          <Animated.View style={[FILL, { opacity: 0, transformOrigin: `${50 * K}px ${4 * K}px` }, OFF_BOT]}>
            <SvgXml width={W} height={H} xml={half('eggB', `0 62 ${ZIG} 100 58 100 124 0 124`, c)} />
          </Animated.View>
          <Animated.View style={[FILL, { opacity: 0, transformOrigin: `${50 * K}px ${120 * K}px` }, OFF_TOP]}>
            <SvgXml width={W} height={H} xml={half('eggT', `0 0 100 0 100 58 ${ZIG_REVERSED} 0 62`, c)} />
          </Animated.View>
          <Crack />
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}
