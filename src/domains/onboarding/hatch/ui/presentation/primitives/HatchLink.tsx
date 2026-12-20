// ponytail: prototype `.link` (text link under the CTA) and `.pill` (header chip: "Need help now?" / quiet "Skip").
// Both press to scale .97 over 160 ms. The 36 pt pill keeps a 44 pt hit area via hitSlop (prototype ::after inset).
// The prototype buzzes only on #skip and the CTAs, never on links or the help pill, so `haptic` is opt-in here.
import React from 'react';
import { Text, type StyleProp, type ViewStyle } from 'react-native';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { buzz } from '../theme/haptics';
import { PressScale } from './PressScale';

export interface HatchLinkProps {
  label: string;
  onPress?: () => void;
  /** not pressable and dimmed (e.g. while a system prompt is up) */
  disabled?: boolean;
  haptic?: boolean;
  /** layout override; defaults to centred with 8 above */
  style?: StyleProp<ViewStyle>;
}

export function HatchLink({ label, onPress, disabled = false, haptic = false, style }: HatchLinkProps): React.JSX.Element {
  return (
    <PressScale
      outerStyle={[{ alignSelf: 'center', marginTop: 8 }, style]}
      className="min-h-[44px] px-3 justify-center"
      dim={0.6}
      disabled={disabled}
      onPress={() => { if (haptic) buzz(); onPress?.(); }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      <Text className="font-body text-t-sub font-bold underline" style={{ color: C.label2 }}>{label}</Text>
    </PressScale>
  );
}

export interface HatchPillProps { label: string; onPress?: () => void; quiet?: boolean; haptic?: boolean }

export function HatchPill({ label, onPress, quiet = false, haptic = false }: HatchPillProps): React.JSX.Element {
  return (
    <PressScale
      hitSlop={{ top: 4, bottom: 4, left: 6, right: 6 }}
      className="min-h-[36px] px-3.5 rounded-pill items-center justify-center"
      style={quiet ? undefined : { backgroundColor: 'rgba(255,255,255,0.72)', borderWidth: 1, borderColor: 'rgba(20,36,20,0.06)' }}
      onPress={() => { if (haptic) buzz(); onPress?.(); }}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text className={`font-body font-bold ${quiet ? 'text-t-body' : 'text-t-foot'}`} style={{ color: C.label2 }}>{label}</Text>
    </PressScale>
  );
}
