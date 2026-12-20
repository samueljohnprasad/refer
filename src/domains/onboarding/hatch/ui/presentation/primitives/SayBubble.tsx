// ponytail: prototype `.say` — Happi's line: white bubble, Fredoka 22/600, tail pointing down at Happi. It pops from its tail
// (translateY 10 + scale .9, 400 ms --spring) and, as a direct child of a screen, replaces the Rise entrance
// (HatchScaffold skips Rise for it). `absolute` = H3's "Hello." bubble, positioned by the caller via `style`.
import React, { useMemo } from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, ReduceMotion, withDelay, withTiming } from 'react-native-reanimated';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { LIFT } from '../theme/eggTheme';
import { SPRING } from '../theme/motion';

function popIn(delay: number, duration: number) {
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ translateY: 10 }, { scale: 0.9 }] },
      animations: {
        opacity: withDelay(delay, withTiming(1, { duration, easing: SPRING })),
        transform: [
          { translateY: withDelay(delay, withTiming(0, { duration, easing: SPRING })) },
          { scale: withDelay(delay, withTiming(1, { duration, easing: SPRING })) },
        ],
      },
    };
  };
}

export interface SayBubbleProps {
  children: React.ReactNode;
  /** font-size override: H3's "Hello." is 30 with 14/26 padding */
  large?: boolean;
  /** ms before the pop (H3: 2400) and its length (H3: 350) */
  delay?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityRole?: 'header' | 'text' | 'alert';
  /** not a direct child of a screen (H3): reduced motion shows it at once, no fade (prototype `:is(.scr>*, …)` list) */
  instant?: boolean;
}

export function SayBubble({
  children, large = false, delay = 0, duration = 400, style, accessibilityRole = 'header', instant = false,
}: SayBubbleProps): React.JSX.Element {
  const { reducedMotion } = useHatchFlow();
  const entering = useMemo(() => {
    if (!reducedMotion) return popIn(delay, duration);
    return instant ? undefined : FadeIn.duration(200).reduceMotion(ReduceMotion.Never);
  }, [reducedMotion, instant, delay, duration]);
  return (
    <Animated.View
      entering={entering}
      className={`self-center max-w-full ${large ? 'px-[26px] py-3.5' : 'px-5 py-3.5'}`}
      style={[
        { marginTop: 12, marginBottom: -10, zIndex: 2, borderRadius: 22, backgroundColor: C.surface, transformOrigin: '50% 100%', ...LIFT },
        style,
      ]}
    >
      <Text
        accessibilityRole={accessibilityRole}
        className="font-display font-semibold text-center text-happy-label"
        style={large ? { fontSize: 30, lineHeight: 36 } : { fontSize: 22, lineHeight: 27, letterSpacing: -0.11 }}
      >
        {children}
      </Text>
      <View
        pointerEvents="none"
        style={{ position: 'absolute', left: '50%', marginLeft: -8, bottom: -7, width: 16, height: 16, borderRadius: 3, backgroundColor: C.surface, transform: [{ rotate: '45deg' }] }}
      />
    </Animated.View>
  );
}
