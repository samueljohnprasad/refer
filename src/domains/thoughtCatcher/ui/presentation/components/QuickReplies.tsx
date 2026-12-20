// ponytail: tap-to-fill chips (`.qrs`). Examples hide once there are words, starters stay.
import React from 'react';
import { View } from 'react-native';
import { Chip, type ChipKind } from './Chip';

export interface QuickRepliesProps {
  items: readonly string[];
  onPick: (text: string) => void;
  selected?: string;
  hidden?: boolean;
  kind?: ChipKind;
}

export function QuickReplies({ items, onPick, selected, hidden, kind = 'suggestion' }: QuickRepliesProps): React.JSX.Element | null {
  if (hidden) return null;
  return (
    <View className="mt-4 flex-row flex-wrap gap-2">
      {items.map((text) => (
        <Chip key={text} kind={kind} label={text.trim()} on={selected !== undefined && selected.trim() === text} onPress={() => onPick(text)} />
      ))}
    </View>
  );
}
