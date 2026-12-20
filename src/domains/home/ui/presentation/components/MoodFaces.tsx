// home.html `.faces`: no dimming of the unpicked faces; the picked face fills tint and scales to 1.14 with a spring landing.
import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { HAPPY_COLORS } from '@/lib/tokens';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { MOODS, type Mood } from '../../../domain/moods';
import { FaceIcon, type MoodKey } from './FaceIcon';

const SPRING = Easing.bezier(0.34, 1.56, 0.64, 1);

// the tile and its icon are one fixed pair (white and grey, or tint and sage), whatever the OS appearance; the label
// under it takes the swapping label tokens like the card or sheet it sits on
function Face({ m, selected, onPress }: { m: Mood; selected: boolean; onPress: () => void }): React.JSX.Element {
  const reduced = useReducedMotion();
  const scale = useSharedValue(selected ? 1.14 : 1);
  useEffect(() => { scale.value = withTiming(selected ? 1.14 : 1, { duration: reduced ? 0 : 350, easing: SPRING }); }, [selected, reduced, scale]);
  const lift = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={onPress} className="min-h-11 flex-1 items-center gap-1.5 py-2">
      <Animated.View
        className="h-11 w-11 items-center justify-center rounded-full"
        style={[lift, { transformOrigin: '50% 100%', backgroundColor: selected ? HAPPY_COLORS.tint : HAPPY_COLORS.surface }]}
      >
        <FaceIcon mood={m.key} size={32} color={selected ? HAPPY_COLORS.accent : HAPPY_COLORS.label2} />
      </Animated.View>
      <Text className={`text-t-cap ${selected ? 'font-nunito-extrabold text-happy-label' : 'font-nunito-semibold text-happy-label-2'}`}>{m.label}</Text>
    </Pressable>
  );
}

export function MoodFaces({ mood, onPick }: { mood: MoodKey | null; onPick: (m: Mood) => void }): React.JSX.Element {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="How’s today going?" className="-mx-1 mt-3 flex-row justify-between">
      {MOODS.map((m) => <Face key={m.key} m={m} selected={mood === m.key} onPress={() => onPick(m)} />)}
    </View>
  );
}
