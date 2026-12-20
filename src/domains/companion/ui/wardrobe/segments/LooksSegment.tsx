// The Looks tab (the sparkle in the tab bar): Looks (AC1-AC5) with Shuffle / Clear / Save, then Today's picks.
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import { itemById, priceOf, type CatalogItem } from '../../../data/catalog';
import { MAX_MY_LOOKS, type Look } from '../../../data/lookCatalog';
import type { ItemId, SavedLook } from '../../../data/source';
import { Tile } from '../Tile';

export interface LooksSegmentProps {
  isOwned: (id: ItemId) => boolean;
  equipped: Partial<Record<GearSlot, ItemId>>;
  preview: Partial<Record<GearSlot, ItemId>>;
  picks: readonly ItemId[];
  onTileTap: (item: CatalogItem) => void;
  allLooks: readonly (Look | SavedLook)[];
  activeLook: (Look | SavedLook) | null;
  onLookTap: (look: Look | SavedLook) => void;
  onWearLook: () => void;
  onShuffle: () => void;
  onClear: () => void;
  onSaveLook: () => void;
  savedCount: number;
}

function QuickAction({ symbol, label, disabled, onPress }: { symbol: SymbolViewProps['name']; label: string; disabled?: boolean; onPress: () => void }): React.JSX.Element {
  return (
    <Pressable
      accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      className={`h-11 flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl bg-happy-surface-2 ${disabled ? 'opacity-40' : 'active:opacity-70'}`}
      style={{ borderCurve: 'continuous' }}
    >
      <SymbolView name={symbol} size={14} tintColor="#4b4b4b" weight="semibold" />
      <Text numberOfLines={1} className="text-t-foot font-nunito-bold text-happy-label-2">{label}</Text>
    </Pressable>
  );
}

export function LooksSegment({
  isOwned, equipped, preview, picks, onTileTap,
  allLooks, activeLook, onLookTap, onWearLook, onShuffle, onClear, onSaveLook, savedCount,
}: LooksSegmentProps): React.JSX.Element {
  const pickItems = picks.map((id) => itemById(id)).filter((i): i is CatalogItem => !!i);
  const ownedOfLook = activeLook ? Object.values(activeLook.set).filter((id) => id && isOwned(id)).length : 0;
  const totalOfLook = activeLook ? Object.keys(activeLook.set).length : 0;
  const looksFull = savedCount >= MAX_MY_LOOKS;

  return (
    <ScrollView className="flex-1" contentContainerClassName="px-4 pb-32 pt-4" showsVerticalScrollIndicator={false}>
      <Text className="mb-2.5 text-t-lead font-nunito-extrabold text-happy-label">Looks</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4" contentContainerClassName="gap-2 px-4">
        {allLooks.map((look) => {
          const on = activeLook?.id === look.id;
          return (
            <Pressable
              key={look.id} onPress={() => onLookTap(look)} accessibilityRole="button" accessibilityState={{ selected: on }}
              className={`h-10 justify-center rounded-pill px-4 ${on ? 'bg-happy-label' : 'bg-happy-surface-2'}`}
            >
              <Text className={`text-t-sub font-nunito-bold ${on ? 'text-happy-bg' : 'text-happy-label-2'}`}>{look.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View className="mt-3 flex-row gap-2">
        <QuickAction symbol="shuffle" label="Shuffle" onPress={onShuffle} />
        <QuickAction symbol="xmark" label="Clear" onPress={onClear} />
        <QuickAction symbol="bookmark.fill" label={looksFull ? `${MAX_MY_LOOKS} saved` : 'Save'} disabled={looksFull} onPress={onSaveLook} />
      </View>
      {activeLook && (
        <View className="mt-3 flex-row items-center gap-3 rounded-[20px] bg-happy-tint p-4" style={{ borderCurve: 'continuous' }}>
          <View className="min-w-0 flex-1">
            <Text className="text-t-sub font-nunito-extrabold text-happy-label">{activeLook.name}</Text>
            <Text className="text-t-foot font-nunito-semibold text-happy-label-2">You have {ownedOfLook} of {totalOfLook}</Text>
          </View>
          {ownedOfLook > 0 && (
            <Pressable accessibilityRole="button" onPress={onWearLook} className="h-10 justify-center rounded-pill bg-happy-label px-4">
              <Text className="text-t-foot font-nunito-extrabold text-happy-bg">Wear look</Text>
            </Pressable>
          )}
        </View>
      )}

      {pickItems.length > 0 && (
        <>
          <View className="mb-2.5 mt-7 flex-row items-center gap-2">
            <Text className="text-t-lead font-nunito-extrabold text-happy-label">Today's picks</Text>
            <View className="rounded-pill px-2 py-0.5" style={{ backgroundColor: '#e8553e' }}>
              <Text className="text-t-cap font-nunito-extrabold text-white">20% off</Text>
            </View>
          </View>
          <View className="flex-row flex-wrap gap-2.5">
            {pickItems.map((item) => (
              <Tile
                key={item.id} item={item} owned={isOwned(item.id)} worn={equipped[item.slot] === item.id}
                tryingOn={preview[item.slot] === item.id} picked effectivePrice={priceOf(item, isOwned(item.id), picks)}
                onPress={() => onTileTap(item)}
              />
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}
