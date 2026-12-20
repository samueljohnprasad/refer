// ponytail: live Happi stage (hero/corner/ask contexts) — replaces the static HappiGuideStage.
// One rig + one thought-cloud, cropped to the prototype's own viewBoxes (.agents/onboarding.html's
// VB_FULL/VB_ASK), driven by a live useHappiGuideMotion() instance owned by the caller.
import React from 'react';
import { View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import Svg from 'react-native-svg';
import { HappiRig, type GearSlot } from '@/src/components/ui/happy-scene/HappiRig';
import type { HappiColour } from './happiColour';
import type { PetKind } from './happiPets';
import { useHappiAnimatedProps } from './useHappiAnimatedProps';
import type { HappiGuideMotion } from './useHappiGuideMotion';
import { ThoughtCloud } from './ThoughtCloud';

const VIEWBOX = {
  full: '10 10 280 250',
  ask: '20 10 195 250',
  // Home (.agents/home.html): full-body figure in the scene (native rig box, aspect-ratio 220/246 per
  // `.scene .happi` css). The account-sheet hero avatar reuses the existing HappiIcon head-crop instead.
  scene: '20 4 220 246',
  // hatch onboarding (.agents/onboarding-hatch.html VB_BODY): the body only, no thought cloud
  body: '36 10 188 242',
} as const;

const ASPECT: Partial<Record<keyof typeof VIEWBOX, number>> = { body: 188 / 242 };

export interface HappiStageProps {
  motion: HappiGuideMotion;
  size: keyof typeof VIEWBOX;
  width?: number;
  /** chest heart colour (the hatch egg); default is the app lavender */
  heartColor?: string;
  /** draw the thought cloud + sun beside Happi; default true, hatch onboarding hides it */
  cloud?: boolean;
  /** Wardrobe's continuous turntable angle (story 2); omit for a front-on, non-turning rig */
  yaw?: SharedValue<number>;
  /** worn Items per Slot (story 2); omit for a bare figure */
  gear?: Partial<Record<GearSlot, string>>;
  /** coat patch/fur + heart (story 3, Wardrobe Colour segment); omit for the default look */
  colour?: HappiColour;
  /** the colour behind her; a turning Happi outlines her near arm against the torso in it */
  halo?: string;
  /** the Following Micropet beside her (HappiPet.tsx); omit or '' for Solo */
  pet?: PetKind | '';
}

export function HappiStage({ motion, size, width = 220, heartColor, cloud = true, yaw, gear, colour, halo, pet }: HappiStageProps): React.JSX.Element {
  const { rigProps, cloudProps } = useHappiAnimatedProps(motion.pose);
  return (
    <View style={{ width, aspectRatio: ASPECT[size] ?? 1 }} accessible={false}>
      <Svg viewBox={VIEWBOX[size]} width="100%" height="100%">
        <HappiRig {...rigProps} scene={motion.scene} grow={motion.grow} heartColor={heartColor} yaw={yaw} gear={gear} colour={colour} halo={halo} pet={pet} />
        {cloud && <ThoughtCloud {...cloudProps} />}
      </Svg>
    </View>
  );
}
