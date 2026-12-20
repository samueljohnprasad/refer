// ponytail: prototype `.btn` / `.btn.ghost` / `.duo`: chunky pill, 56 high, darker rim it sinks into.
// Every tap buzzes here (prototype calls buzz() in each handler) unless `haptic` is off, so screens must not buzz again.
import React, { Children } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { buzz } from '../theme/haptics';
import { CSS_OPEN } from '../theme/motion';
import { RimPressable } from './RimPressable';

export interface HatchButtonProps {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  variant?: 'solid' | 'ghost';
  accessibilityLabel?: string;
  /** prototype buzz() on every CTA; the SOS sheet's Back does not */
  haptic?: boolean;
}

const SKIN = {
  solid: { face: { backgroundColor: C.ink, borderColor: C.ink }, rim: C.accent, text: '#ffffff' },
  ghost: { face: { backgroundColor: C.surface, borderColor: C.sep }, rim: C.sep, text: C.label2 },
  disabled: { face: { backgroundColor: C.sep, borderColor: C.sep }, rim: '#d4d4d4', text: C.label3 },
} as const;

export function HatchButton({
  label, onPress, disabled = false, variant = 'solid', accessibilityLabel, haptic = true,
}: HatchButtonProps): React.JSX.Element {
  const skin = disabled ? SKIN.disabled : SKIN[variant];
  return (
    <RimPressable
      className="w-full mb-1"
      depth={4}
      sink={3}
      radius={999}
      rim={skin.rim}
      frozen={disabled}
      disabled={disabled}
      faceStyle={{ ...skin.face, borderWidth: variant === 'ghost' && !disabled ? 2 : 0 }}
      faceClassName="min-h-[56px] flex-row items-center justify-center gap-2 px-6 py-3"
      onPress={() => { if (haptic) buzz(); onPress?.(); }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
    >
      <Animated.Text
        className="font-body text-t-body font-extrabold"
        style={{ color: skin.text, transitionProperty: 'color', transitionDuration: '200ms', transitionTimingFunction: CSS_OPEN }}
      >
        {label}
      </Animated.Text>
    </RimPressable>
  );
}

/** `.duo`: two buttons side by side, 1fr / 1.7fr (H4 footer: Shuffle, Next) */
export function HatchDuo({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <View className="flex-row gap-2">
      {Children.toArray(children).map((child, i) => (
        <View key={i} style={{ flex: i === 0 ? 1 : 1.7 }}>{child}</View>
      ))}
    </View>
  );
}
