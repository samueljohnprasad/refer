// The Bamboo Trail with Happi walking it: the world, lit for the slot, and the one walking Happi between its back and
// front layers. Home's Away hero, the Return Story and the Playground each draw this and drive `progress` their own way.
import React, { useMemo } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import type { GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import type { Region } from '../data/catalog';
import type { TimeSlot } from '../domain/timeSlot';
import { regionLightFor } from './trailLight';
import { trailLayout } from './trailLayout';
import { WalkingHappi } from './WalkingHappi';
import { WorldScene } from './WorldScene';

export interface TrailSceneProps {
  progress: SharedValue<number>;
  slot: TimeSlot;
  /** the box the scene is drawn in, which places Happi on it */
  width: number;
  height: number;
  reducedMotion: boolean;
  regionId?: Region | null;
  grow: number;
  gear?: Partial<Record<GearSlot, string>>;
}

export const TrailScene = React.memo(function TrailScene({
  progress, slot, width, height, reducedMotion, regionId = null, grow, gear,
}: TrailSceneProps): React.JSX.Element {
  const layout = useMemo(() => trailLayout(width, height), [width, height]);
  const halo = regionLightFor(regionId ?? 'bamboo', slot).halo;
  return (
    <WorldScene regionId={regionId} progress={progress} slot={slot} reducedMotion={reducedMotion} width={width} height={height}>
      <WalkingHappi layout={layout} grow={grow} gear={gear} halo={halo} reducedMotion={reducedMotion} />
    </WorldScene>
  );
});
