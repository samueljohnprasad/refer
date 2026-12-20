// ponytail: prototype `.chips .chip` (H4): flat fill, picked = tint + 2px ink ring (inset in CSS, a transparent-when-off
// border here so nothing shifts). Press scales .96 over 120 ms; colour changes ease 200 ms.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { PRONOUNS, type Pronoun } from '../../../domain/hatch';
import { buzz } from '../theme/haptics';
import { CSS_OPEN } from '../theme/motion';

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }): React.JSX.Element {
  const [down, setDown] = useState(false);
  return (
    <Pressable
      className="flex-1"
      onPress={() => { buzz(); onPress(); }}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={label}
    >
      <Animated.View
        className="min-h-[44px] items-center justify-center rounded-pill"
        style={{
          backgroundColor: on ? C.tint : C.surface2,
          borderWidth: 2,
          borderColor: on ? C.ink : 'transparent',
          transform: [{ scale: down ? 0.96 : 1 }],
          transitionProperty: ['transform', 'backgroundColor', 'borderColor'],
          transitionDuration: ['120ms', '200ms', '200ms'],
          transitionTimingFunction: CSS_OPEN,
        }}
      >
        <Text className="font-body text-t-sub font-bold" style={{ color: on ? C.accent : C.label2 }}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function PronounChips({ value, onChange }: { value: Pronoun; onChange: (p: Pronoun) => void }): React.JSX.Element {
  return (
    <View className="flex-row gap-2 mt-3" role="group" accessibilityLabel="Pronouns">
      {PRONOUNS.map((p) => <Chip key={p} label={p} on={p === value} onPress={() => onChange(p)} />)}
    </View>
  );
}
