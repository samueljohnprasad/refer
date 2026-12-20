import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

/** the stalk from .agents/home.html */
export function BambooIcon({ size = 14 }: { size?: number }): React.JSX.Element {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} accessible={false}>
      <Rect x={8.5} y={1.5} width={7} height={21} rx={3.5} fill="#8fbf7a" />
      <Path d="M8.5 8h7M8.5 15h7" stroke="#44633f" strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}

export interface BambooChipProps {
  bamboo: number;
  onPress: () => void;
}

// 44 pt target around a 32 pt pill
export function BambooChip({ bamboo, onPress }: BambooChipProps): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Bamboo ${bamboo}. Open history`}
      className="h-11 justify-center"
    >
      <View className="h-8 flex-row items-center gap-1.5 pl-2.5 pr-3 rounded-pill bg-happy-surface border border-happy-sep">
        <BambooIcon />
        <Text className="text-t-foot font-nunito-extrabold text-happy-accent dark:text-happy-label" style={{ fontVariant: ['tabular-nums'] }}>
          {bamboo}
        </Text>
      </View>
    </Pressable>
  );
}
