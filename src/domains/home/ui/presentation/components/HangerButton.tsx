// The Wardrobe's entry point (story 7.2): the hanger glyph in Home's glass capsule.
// Home composes it so Companion code never imports another domain.
import React from 'react';
import { Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';
import * as Haptics from 'expo-haptics';
import { headerInk } from '../views/HomeHeaderBar';

export function HangerButton({ onPress, night }: { onPress: () => void; night: boolean }): React.JSX.Element {
  return (
    <Pressable
      onPress={() => { void Haptics.selectionAsync(); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel="Wardrobe"
      accessibilityHint="Dress Happi"
      className="h-10 w-10 items-center justify-center rounded-full active:scale-90 active:opacity-70"
    >
      <SymbolView name="hanger" size={19} tintColor={headerInk(night)} weight="semibold" />
    </Pressable>
  );
}
