// home.html `.fcard`: the Find card that rises over the world when the walk ends. A 128 pt tint circle holds the Find on
// Happi, overlapping the card's top by 64 pt; then the headline, the Bamboo line and the choice. The Adventure already
// settled at arrive(): "Wear it" and "Keep" never pay or grant anything. The card is `bg-happy-surface` (white in light
// appearance, as the prototype) so its swapping label tokens stay readable in dark appearance.
import React, { useEffect } from 'react';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';
import Animated, { Easing, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg from 'react-native-svg';
import { useCSSVariable } from 'uniwind';
import { HAPPY_COLORS } from '@/lib/tokens';
import { Button } from '@/src/components/ui/Button';
import { GEAR_CROP, type GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import { HappiStatic } from '@/src/components/ui/happy-scene/HappiRig';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { FOUND_LINE } from '../data/regions';
import { BambooIcon } from './BambooChip';

const EASE = Easing.bezier(0.32, 0.72, 0, 1); // --ease

export interface ReturnFindCardProps {
  item?: { id: string; name: string; slot: GearSlot };
  bamboo: number;
  onWear: () => void;
  onKeep: () => void;
}

export function ReturnFindCard({ item, bamboo, onWear, onKeep }: ReturnFindCardProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const { bottom } = useSafeAreaInsets();
  // the 6 pt ring that cuts the circle out of the card's top edge is the card's own colour
  const ring = (useCSSVariable('--color-happy-surface') as string | undefined) ?? HAPPY_COLORS.surface;
  const line = item ? FOUND_LINE[item.id] ?? `Found ${item.name}!` : 'Back home, safe and sound.';
  // home.html `C.announce`: said once as the card appears, as the Skip pill goes away
  useEffect(() => { AccessibilityInfo.announceForAccessibility(`${line} Plus ${bamboo} Bamboo.`); }, [line, bamboo]);
  return (
    <Animated.View
      entering={reduced ? undefined : SlideInDown.duration(400).easing(EASE)}
      accessibilityRole="summary"
      className="absolute left-4 right-4 rounded-[28px] bg-happy-surface px-4 pb-4"
      style={{ bottom: 24 + bottom, boxShadow: '0 12px 40px rgba(0,0,0,0.18)' }}
    >
      {item ? (
        <View className="-mt-16 mb-2 h-32 w-32 self-center overflow-hidden rounded-full bg-happy-tint" style={{ boxShadow: `0 0 0 6px ${ring}` }}>
          <Svg viewBox={GEAR_CROP[item.slot]} width="100%" height="100%">
            <HappiStatic yaw={item.slot === 'back' ? 150 : 24} gear={{ [item.slot]: item.id }} />
          </Svg>
        </View>
      ) : (
        <View className="h-6" />
      )}
      <Text accessibilityRole="header" className="text-center font-display text-t-h text-happy-label" style={{ lineHeight: 28 }}>{line}</Text>
      <View className="mt-1 flex-row items-center justify-center gap-1.5">
        <BambooIcon size={18} />
        <Text className="text-t-body font-nunito-semibold text-happy-label-2">+{bamboo} Bamboo for the trip</Text>
      </View>
      {item ? (
        <>
          <View className="mt-3"><Button label="Wear it" size="lg" onPress={onWear} /></View>
          <Pressable accessibilityRole="button" onPress={onKeep} className="mt-1 min-h-11 items-center justify-center">
            <Text className="text-t-sub font-nunito-semibold text-happy-label-2">Keep</Text>
          </Pressable>
        </>
      ) : (
        <View className="mt-3"><Button label="Lovely" size="lg" onPress={onKeep} /></View>
      )}
    </Animated.View>
  );
}
