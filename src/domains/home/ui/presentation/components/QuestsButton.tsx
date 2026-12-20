// home.html `#qst`: the Quests flag, with a red dot while a reward is waiting to be claimed.
import React from 'react';
import { Pressable, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import * as Haptics from 'expo-haptics';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { headerInk } from '../views/HomeHeaderBar';

export interface QuestsButtonProps { onPress: () => void; night: boolean; claimable: number }

export function QuestsButton({ onPress, night, claimable }: QuestsButtonProps): React.JSX.Element {
  return (
    <Pressable
      onPress={() => { void Haptics.selectionAsync(); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={claimable ? `Quests, ${claimable} to claim` : 'Quests'}
      className="h-10 w-10 items-center justify-center rounded-full active:scale-90 active:opacity-70"
    >
      <SymbolView name="flag.fill" size={18} tintColor={headerInk(night)} weight="semibold" />
      {claimable > 0 && (
        <View
          className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: HOME_COLORS.questDot, boxShadow: '0 0 0 2px #ffffff' }}
        />
      )}
    </Pressable>
  );
}
