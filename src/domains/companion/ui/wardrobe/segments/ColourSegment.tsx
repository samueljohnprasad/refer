// The Colour segment: a free Heart row (AC6) + the buyable Coat grid (AC7-AC9, AC15). Split out of
// WardrobeScreen.tsx (AGENTS.md's 300-line cap); takes its slice of state and handlers as props.
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ACCENTS } from '../../../data/accentCatalog';
import { CLASSIC, COATS, coatUnlocked, type Coat } from '../../../data/coatCatalog';
import { STAGE_GROW } from '../../../data/stageGrow';
import type { Stage } from '../../../data/source';
import { CoatTile } from '../Tile';

export interface ColourSegmentProps {
  heart: string;
  coat: string;
  coatsOwned: readonly string[];
  stage: Stage;
  /** a Coat being tried on (tapped, unowned, buy sheet pending); null once bought or dismissed */
  coatPreview: string | null;
  onHeartTap: (id: string) => void;
  onCoatTap: (coat: Coat) => void;
}

export function ColourSegment({
  heart, coat, coatsOwned, stage, coatPreview, onHeartTap, onCoatTap,
}: ColourSegmentProps): React.JSX.Element {
  return (
    <ScrollView className="flex-1" contentContainerClassName="px-4 pb-32 pt-4" showsVerticalScrollIndicator={false}>
      <View className="mb-2.5 flex-row items-center gap-2">
        <Text className="text-t-lead font-nunito-extrabold text-happy-label">Heart</Text>
        <View className="rounded-pill bg-happy-tint px-2 py-0.5"><Text className="text-t-cap font-nunito-extrabold text-happy-accent">Free</Text></View>
      </View>
      <View className="flex-row flex-wrap gap-3">
        {ACCENTS.map((a) => {
          const picked = coat === CLASSIC.id && heart === a.id;
          return (
            <Pressable
              key={a.id} onPress={() => onHeartTap(a.id)} accessibilityRole="button"
              accessibilityState={{ selected: picked }} accessibilityLabel={`${a.name} heart`}
              className="items-center gap-1.5 w-16"
            >
              <View className={`h-12 w-12 items-center justify-center rounded-full border-[2.5px] ${picked ? 'border-happy-label' : 'border-transparent'}`}>
                <View className="h-10 w-10 rounded-full" style={{ backgroundColor: a.hex }} />
              </View>
              <Text className="text-t-cap font-nunito-bold text-happy-label-2">{a.name}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text className="mb-2.5 mt-7 text-t-lead font-nunito-extrabold text-happy-label">Coats</Text>
      <View className="flex-row flex-wrap gap-2.5">
        {COATS.map((c) => (
          <CoatTile
            key={c.id} coat={c} owned={coatsOwned.includes(c.id)} worn={coat === c.id}
            tryingOn={coatPreview === c.id} unlocked={coatUnlocked(c, stage)} grow={STAGE_GROW[stage]} onPress={() => onCoatTap(c)}
          />
        ))}
      </View>
      <Text className="mt-4 text-t-foot font-nunito-semibold text-happy-label-3">
        A coat recolours all of Happi. Your Items keep their own colours.
      </Text>
    </ScrollView>
  );
}
