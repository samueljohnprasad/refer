// The Den segment: buy/switch/sell across the five Den Slots (AC10-AC13), feeding DenScene/DenSlots unchanged.
// Split out of WardrobeScreen.tsx (AGENTS.md's 300-line cap); takes its slice of state and handlers as props.
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { DEN, denKey, denSellPrice, isStarterDen, type DenOption } from '../../../data/denCatalog';
import type { DenSlot } from '../../../data/source';
import type { DenTheme } from '../../../data/roomPrefs';
import { DEN_INFO } from '../../dens';
import { ChoiceTile } from '../ChoiceTile';
import { DenTile } from '../Tile';

export interface DenSegmentProps {
  /** the picked Den theme; only the Cozy Den has slots to decorate */
  theme: DenTheme;
  onTheme: (theme: DenTheme) => void;
  dslot: DenSlot;
  onDslotChange: (slot: DenSlot) => void;
  den: Record<DenSlot, string>;
  denOwned: readonly string[];
  /** the option id (within `dslot`) being tried on, awaiting its buy confirm */
  previewId: string | null;
  onOptionTap: (slot: DenSlot, option: DenOption) => void;
  onSellTap: (slot: DenSlot, option: DenOption) => void;
}

export function DenSegment({ theme, onTheme, dslot, onDslotChange, den, denOwned, previewId, onOptionTap, onSellTap }: DenSegmentProps): React.JSX.Element {
  const options = DEN.find((d) => d.slot === dslot)?.options ?? [];
  return (
    <ScrollView className="flex-1" contentContainerClassName="px-4 pb-32 pt-4" showsVerticalScrollIndicator={false}>
      <View className="mb-4 flex-row flex-wrap gap-2.5">
        {DEN_INFO.map((d) => (
          <ChoiceTile key={d.id} art={<SymbolView name={d.symbol} size={30} tintColor="#4b4b4b" />} label={d.label} selected={theme === d.id} onPress={() => onTheme(d.id)} />
        ))}
      </View>
      {theme !== 'room' ? (
        <Text className="text-t-foot font-nunito-semibold text-happy-label-3">This room comes furnished. Pick the Cozy Den to decorate its wall, rug and corners.</Text>
      ) : (
      <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4 mb-3" contentContainerClassName="gap-2 px-4">
        {DEN.map((d) => (
          <Pressable key={d.slot} onPress={() => onDslotChange(d.slot)} accessibilityRole="tab" accessibilityState={{ selected: dslot === d.slot }} className={`h-10 justify-center rounded-pill px-4 ${dslot === d.slot ? 'bg-happy-label' : 'bg-happy-surface-2'}`}>
            <Text className={`text-t-sub font-nunito-bold ${dslot === d.slot ? 'text-happy-bg' : 'text-happy-label-2'}`}>{d.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View className="flex-row flex-wrap gap-2.5">
        {options.map((option) => {
          const key = denKey(dslot, option.id);
          const owned = denOwned.includes(key);
          const inUse = den[dslot] === option.id;
          const sellAmount = owned && !inUse && !isStarterDen(dslot, option.id) ? denSellPrice(dslot, option.id) : 0;
          return (
            <DenTile
              key={option.id || 'none'} slot={dslot} option={option} owned={owned} inUse={inUse}
              tryingOn={previewId === option.id} sellAmount={sellAmount || undefined}
              onPress={() => onOptionTap(dslot, option)} onSell={() => onSellTap(dslot, option)}
            />
          );
        })}
      </View>
      <Text className="mt-4 text-t-foot font-nunito-semibold text-happy-label-3">Starter pieces are free and stay. Trying a piece shows it in the room above.</Text>
      </>
      )}
    </ScrollView>
  );
}
