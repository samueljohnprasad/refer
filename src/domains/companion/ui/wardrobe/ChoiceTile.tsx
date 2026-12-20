// A Den-theme or Pet tile: the same soft grey square as the Item tiles, its art above the name and a ring on the one in
// use. Both are free and device-local, so there is no price, owned or preview state, only which one is picked.
import React from 'react';
import { Pressable, Text, View } from 'react-native';

export function ChoiceTile({ art, label, selected, onPress }: {
  art: React.ReactNode; label: string; selected: boolean; onPress: () => void;
}): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      className="w-[31.5%] active:opacity-80"
    >
      <View
        className={`aspect-square items-center justify-center gap-1 overflow-hidden rounded-[20px] bg-happy-surface-2 ${selected ? 'border-[2.5px] border-happy-label' : ''}`}
        style={{ borderCurve: 'continuous' }}
      >
        <View className="h-16 items-center justify-center">{art}</View>
        <Text numberOfLines={2} className="px-2 text-center text-t-cap font-nunito-extrabold text-happy-label-2">{label}</Text>
      </View>
    </Pressable>
  );
}
