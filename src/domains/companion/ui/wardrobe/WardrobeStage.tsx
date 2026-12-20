// The Wardrobe's stage, a BitePal-style scene running edge to edge under the status bar: the live turning Happi
// on a sky and a soft hill (shared by Items and Colour, recoloured via `colour`) or the Den preview. At most one
// of these mounts at a time, so at most one animated HappiRig exists on screen (FR-5).
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Ellipse } from 'react-native-svg';
import { HappiStage } from '@/src/components/ui/happy-scene/HappiStage';
import type { GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import type { HappiColour } from '@/src/components/ui/happy-scene/happiColour';
import type { HappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import type { WardrobeTurn } from '@/src/components/ui/happy-scene/useWardrobeTurn';
import type { PetKind } from '@/src/components/ui/happy-scene/happiPets';
import type { DenTheme } from '../../data/roomPrefs';
import type { DenSlot } from '../../data/source';
import { DenScene } from '../DenScene';
import type { Segment } from './segments';
import { GlassButton } from './WardrobeChrome';

// the scene is a picture, not chrome, so it keeps its light colours in dark mode, like BitePal's
const SKY = ['#CDE6F4', '#E3F0EC', '#EEF5E4'] as const;
/** the colour behind her body: her near arm is outlined in it */
const HALO = '#EAF3E6';
const HILL = '#CFE4BC';

export interface WardrobeStageProps {
  segment: Segment;
  stageHeight: number;
  motion: HappiGuideMotion;
  turn: WardrobeTurn;
  gearForStage: Partial<Record<GearSlot, string>>;
  trying: boolean;
  reducedMotion: boolean;
  den: Record<DenSlot, string>;
  /** the picked Den theme and Pet (device-local, roomPrefs.ts) */
  theme: DenTheme;
  pet: PetKind | '';
  denCamera: SharedValue<number>;
  /** preview/worn patch+fur+heart (AC6-AC9); undefined outside the Colour segment */
  colour?: HappiColour;
  /** room for the floating top bar */
  topInset: number;
}

export function WardrobeStage({
  segment, stageHeight, motion, turn, gearForStage, trying, reducedMotion, den, theme, pet, denCamera, colour, topInset,
}: WardrobeStageProps): React.JSX.Element {
  if (segment === 'den') {
    return (
      <View style={{ height: stageHeight }} className="overflow-hidden">
        <DenScene den={den} theme={theme} slot="day" reducedMotion={reducedMotion} camera={denCamera} />
      </View>
    );
  }
  const figure = (stageHeight - topInset) * 0.95;
  return (
    <View style={{ height: stageHeight }} className="overflow-hidden">
      <LinearGradient colors={SKY} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />
      <Svg width="100%" height={stageHeight * 0.3} style={{ position: 'absolute', bottom: 0 }} viewBox="0 0 100 30" preserveAspectRatio="none">
        <Ellipse cx={50} cy={34} rx={78} ry={22} fill={HILL} />
      </Svg>
      <View
        className="absolute inset-x-0 bottom-9 items-center justify-end"
        style={{ top: topInset }}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Happi, turntable"
        accessibilityValue={{ text: turn.angleLabel }}
        accessibilityActions={turn.accessibilityActions}
        onAccessibilityAction={turn.onAccessibilityAction}
        onTouchStart={turn.touch.onTouchStart}
        onTouchMove={turn.touch.onTouchMove}
        onTouchEnd={turn.touch.onTouchEnd}
        onTouchCancel={turn.touch.onTouchCancel}
      >
        <HappiStage motion={motion} size="scene" width={figure * 0.82} cloud={false} yaw={turn.yaw} gear={gearForStage} colour={colour} halo={HALO} pet={pet} />
      </View>
      {trying && (
        <View className="absolute self-center rounded-pill bg-happy-label px-3 py-1" style={{ top: topInset + 4 }}>
          <Text className="text-t-cap font-nunito-extrabold text-white">Trying on</Text>
        </View>
      )}
      <View className="absolute left-4" style={{ top: topInset + (stageHeight - topInset) / 2 - 20 }}>
        <GlassButton symbol="chevron.left" label="Turn Happi left" onPress={() => turn.turnBy(-45)} />
      </View>
      <View className="absolute right-4" style={{ top: topInset + (stageHeight - topInset) / 2 - 20 }}>
        <GlassButton symbol="chevron.right" label="Turn Happi right" onPress={() => turn.turnBy(45)} />
      </View>
    </View>
  );
}
