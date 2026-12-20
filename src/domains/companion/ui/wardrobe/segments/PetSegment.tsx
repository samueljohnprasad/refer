// The Pet segment: Solo or one of the five Following Micropets (happi-360.html's pet selector). Free; the stage above
// shows her turning with the pet beside her, and the pick follows her to Home and the trail.
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { PetThumb } from '@/src/components/ui/happy-scene/HappiPet';
import { PET_INFO, PET_KINDS, type PetKind } from '@/src/components/ui/happy-scene/happiPets';
import { ChoiceTile } from '../ChoiceTile';

export function PetSegment({ pet, onPick }: { pet: PetKind | ''; onPick: (pet: PetKind | '') => void }): React.JSX.Element {
  return (
    <ScrollView className="flex-1" contentContainerClassName="px-4 pb-32 pt-4" showsVerticalScrollIndicator={false}>
      <View className="flex-row flex-wrap gap-2.5">
        <ChoiceTile art={<SymbolView name="person.fill" size={30} tintColor="#4b4b4b" />} label="Solo" selected={pet === ''} onPress={() => onPick('')} />
        {PET_KINDS.map((kind) => (
          <ChoiceTile key={kind} art={<PetThumb kind={kind} size={64} />} label={PET_INFO[kind].label} selected={pet === kind} onPress={() => onPick(kind)} />
        ))}
      </View>
      <Text className="mt-4 text-t-foot font-nunito-semibold text-happy-label-3">Pets are free. Yours follows Happi at home, on the trail and here.</Text>
    </ScrollView>
  );
}
