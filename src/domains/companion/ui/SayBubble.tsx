// Happi's speech bubble (home.html `.say`), shared by the Den's Happi and the trail's. It hangs over her head with a tail
// pointing down at it, pops in after .9 s the first time and at once when the line changes (a mood answer, the trip's line).
import React, { useEffect, useRef, useState } from 'react';
import { Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { HAPPY_COLORS } from '@/lib/tokens';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { placeSay, type SayAnchor } from './sayPlacement';

const POP = Easing.bezier(0.34, 1.56, 0.64, 1); // --spring
const RING = 'rgba(20,36,20,0.08)';
// The bubble is white in both colour schemes (as in home.html), so its ink is the fixed light-scheme label: the
// `text-happy-label` class turns near-white under a dark OS scheme and would vanish on it.
const INK = HAPPY_COLORS.label;
const PAPER = HAPPY_COLORS.surface;
// above the hero's chip row (z-10), which the bubble may overlap when Happi's head is high; `pointerEvents="none"` keeps the chips tappable
const ABOVE_CHIPS = 20;

export interface SayBubbleProps extends SayAnchor { say: string }

interface SayLineProps extends SayBubbleProps { firstLine: React.RefObject<boolean> }

// One line. Mounted per line (`key={say}`), so its measured size starts empty: it stays invisible until it has been
// measured and placed, and only then pops. No frame ever shows the new text at the previous line's position.
function SayLine({ say, headX, headTop, heroWidth, firstLine }: SayLineProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const shown = useSharedValue(0);
  const placed = size !== null;

  useEffect(() => {
    if (!placed) return;
    const delay = firstLine.current ? 900 : 0;
    firstLine.current = false;
    shown.value = reduced ? 1 : withDelay(delay, withTiming(1, { duration: 450, easing: POP }));
  }, [placed, reduced, firstLine, shown]);

  const onLayout = (e: LayoutChangeEvent): void => {
    const { width, height } = e.nativeEvent.layout;
    setSize((s) => (s && s.w === width && s.h === height ? s : { w: width, h: height }));
  };
  const place = size ? placeSay({ headX, headTop, heroWidth, bubbleWidth: size.w, bubbleHeight: size.h }) : null;
  const pop = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ scale: 0.8 + 0.2 * shown.value }] }));

  return (
    <View pointerEvents="none" style={{ position: 'absolute', zIndex: ABOVE_CHIPS, left: place?.left ?? 0, top: place?.top ?? 0, opacity: place ? 1 : 0 }}>
      <Animated.View style={[pop, { transformOrigin: `${place?.tailX ?? 26}px 100%` }]}>
        <View
          onLayout={onLayout}
          className="max-w-[220px] rounded-[18px] px-3.5 pb-[11px] pt-2.5"
          style={{ backgroundColor: PAPER, borderWidth: 2, borderBottomWidth: 4, borderColor: RING }}
        >
          <Text className="font-display text-t-sub" style={{ color: INK, lineHeight: 19, letterSpacing: -0.075 }}>{say}</Text>
        </View>
        {/* the prototype offsets the tail from the bubble's padding box (inside its 2 and 4 pt borders); this sibling is offset from the border box */}
        <View
          style={{
            position: 'absolute', left: (place?.tailX ?? 26) - 6.5, bottom: -4, width: 11, height: 11,
            backgroundColor: PAPER, borderColor: RING, borderRightWidth: 2, borderBottomWidth: 2,
            borderBottomRightRadius: 3, transform: [{ rotate: '45deg' }],
          }}
        />
      </Animated.View>
    </View>
  );
}

// Holds the one thing that outlives a line: whether any line has popped yet (the first waits .9 s, later ones do not).
export function SayBubble(props: SayBubbleProps): React.JSX.Element {
  const firstLine = useRef(true);
  return <SayLine key={props.say} {...props} firstLine={firstLine} />;
}
