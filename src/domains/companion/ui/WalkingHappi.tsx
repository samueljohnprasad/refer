// The one Happi on the trail (Home's Away hero, the Return Story, the Playground): the depth rig held at a fixed yaw,
// walking in place while the world scrolls past her. Under Reduce Motion she stands in the prototype's three-quarter pose.
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import type { GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { HappiStage } from '@/src/components/ui/happy-scene/HappiStage';
import { useHappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import { useRoomPrefs } from '../data/roomPrefs';
import type { TrailLayout } from './trailLayout';

const PROFILE_RIGHT = 90;
const THREE_QUARTER = 24;

export interface WalkingHappiProps {
  layout: TrailLayout;
  /** life stage, as Home's standing Happi is drawn */
  grow: number;
  /** worn Items per Slot, on from her first frame */
  gear?: Partial<Record<GearSlot, string>>;
  /** the colour behind her, which her near arm is outlined in */
  halo: string;
  reducedMotion: boolean;
}

export function WalkingHappi({ layout, grow, gear, halo, reducedMotion }: WalkingHappiProps): React.JSX.Element {
  const motion = useHappiGuideMotion({ grow });
  const { pet } = useRoomPrefs();
  const yaw = useSharedValue(reducedMotion ? THREE_QUARTER : PROFILE_RIGHT);
  useEffect(() => {
    yaw.value = reducedMotion ? THREE_QUARTER : PROFILE_RIGHT;
    motion.setPose(reducedMotion ? ActingPose.Content : ActingPose.Walk);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);
  return (
    <View pointerEvents="none" className="absolute" style={{ left: layout.left, top: layout.top }}>
      <HappiStage motion={motion} size="scene" width={layout.size} cloud={false} yaw={yaw} gear={gear} halo={halo} pet={pet} />
    </View>
  );
}
