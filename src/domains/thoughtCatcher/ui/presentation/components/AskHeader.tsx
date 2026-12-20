// ponytail: Happi asks one question in a tinted bubble; the instruction sits under it as plain app text
// (thought-catcher.html `.ask` + `.sub`). Happi keeps its box while hidden so the question never jumps.
import React from 'react';
import { View, Text } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

// `.ask .happi`: hides over 200ms ease-in (scale .96), returns over 250ms ease-out — the CSS keyword curves.
const EASE_IN = Easing.bezier(0.42, 0, 1, 1);
const EASE_OUT = Easing.bezier(0, 0, 0.58, 1);

export interface AskHeaderProps {
  question: string;
  sub?: string;
  /** Happi's figure, already sized to 84; omitted after a crisis phrase */
  happi?: React.ReactNode;
  happiHidden?: boolean;
}

export function AskHeader({ question, sub, happi, happiHidden }: AskHeaderProps): React.JSX.Element {
  const shown = useSharedValue(happiHidden ? 0 : 1);
  React.useEffect(() => {
    shown.value = withTiming(happiHidden ? 0 : 1, { duration: happiHidden ? 200 : 250, easing: happiHidden ? EASE_IN : EASE_OUT });
  }, [happiHidden, shown]);
  const fade = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ scale: 0.96 + 0.04 * shown.value }] }));
  return (
    <View>
      <View className="mt-4 mb-6 flex-row items-end gap-2">
        {happi ? (
          <Animated.View style={[{ width: 84, aspectRatio: 220 / 246, marginBottom: -4 }, fade]}>{happi}</Animated.View>
        ) : null}
        <View className="flex-1 self-center rounded-2xl bg-happy-tint px-4 py-3">
          {happi ? (
            <View
              style={{ position: 'absolute', left: -8, bottom: 18, borderTopWidth: 8, borderBottomWidth: 8, borderRightWidth: 8, borderColor: 'transparent', borderRightColor: '#f2f8ef' }}
            />
          ) : null}
          <Text accessibilityRole="header" className="font-display text-t-h leading-[28px] text-happy-label" style={{ letterSpacing: -0.24 }}>{question}</Text>
        </View>
      </View>
      {sub ? <Text className="-mt-3 mb-4 text-t-sub font-nunito-medium leading-[22px] text-happy-label-2">{sub}</Text> : null}
    </View>
  );
}
