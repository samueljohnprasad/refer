// One gear Slot's grid (story 2), BitePal-style: three square tiles a row under the tab bar. Today's picks and
// Looks moved to their own tab (LooksSegment).
import React from 'react';
import { ScrollView, View } from 'react-native';
import type { GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import { ITEMS, priceOf, type CatalogItem } from '../../../data/catalog';
import type { ItemId } from '../../../data/source';
import { Tile } from '../Tile';

export interface ItemsSegmentProps {
  slot: GearSlot;
  isOwned: (id: ItemId) => boolean;
  equipped: Partial<Record<GearSlot, ItemId>>;
  preview: Partial<Record<GearSlot, ItemId>>;
  picks: readonly ItemId[];
  onTileTap: (item: CatalogItem) => void;
}

export function ItemsSegment({ slot, isOwned, equipped, preview, picks, onTileTap }: ItemsSegmentProps): React.JSX.Element {
  return (
    <ScrollView className="flex-1" contentContainerClassName="px-4 pb-32 pt-4" showsVerticalScrollIndicator={false}>
      <View className="flex-row flex-wrap gap-2.5">
        {ITEMS.filter((i) => i.slot === slot).map((item) => (
          <Tile
            key={item.id} item={item} owned={isOwned(item.id)} worn={equipped[item.slot] === item.id}
            tryingOn={preview[item.slot] === item.id} picked={picks.includes(item.id) && !isOwned(item.id)}
            effectivePrice={priceOf(item, isOwned(item.id), picks)} onPress={() => onTileTap(item)}
          />
        ))}
      </View>
    </ScrollView>
  );
}
