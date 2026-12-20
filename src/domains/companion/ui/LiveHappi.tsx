// The one live Happi on Home: the figure, the touch surface, the "Boop Happi" button and her speech bubble. It is
// mounted only while Happi may be on screen, so unmounting it stops her motion clock too (FR-3).
import React, { useEffect, useRef } from 'react';
import { Pressable, View, type GestureResponderEvent } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { HappiStage } from '@/src/components/ui/happy-scene/HappiStage';
import type { GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import type { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { useHappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import { useWardrobeTurn } from '@/src/components/ui/happy-scene/useWardrobeTurn';
import { useRoomPrefs } from '../data/roomPrefs';
import { HOME_POSE, type TimeSlot } from '../domain/timeSlot';
import type { DenLayout } from './denLayout';
import { SayBubble } from './SayBubble';
import { headAnchor } from './sayPlacement';
import { useDenTouch } from './useDenTouch';
import { useDrawnGrow } from './useDrawnGrow';

const BOOP_TARGET = 64;
const BOOP_AT = 0.62; // down Happi's body, clear of the head so a rub across it still reaches the touch surface

export interface LiveHappiProps {
  slot: TimeSlot;
  /** a mood answer's pose; otherwise Happi stands in her home pose for the slot */
  poseOverride?: ActingPose | null;
  say?: string;
  layout: DenLayout;
  camera: SharedValue<number>;
  reducedMotion: boolean;
  /** worn Items per Slot (story 2); shown from the first frame, never a bare body that redraws (FR-2) */
  gear?: Partial<Record<GearSlot, string>>;
}

export function LiveHappi({ slot, poseOverride, say, layout, camera, reducedMotion, gear }: LiveHappiProps): React.JSX.Element {
  const pose = poseOverride ?? HOME_POSE[slot];
  const squashRef = useRef<() => void>(null);
  const grow = useDrawnGrow(reducedMotion, squashRef);
  const motion = useHappiGuideMotion({ grow });
  useEffect(() => {
    motion.setPose(pose);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pose]);
  useEffect(() => {
    squashRef.current = motion.squash;
  }, [motion.squash]);
  const { surface, boop } = useDenTouch({ motion, layout, pose, camera, reducedMotion });
  const turn = useWardrobeTurn(0);
  // a drag turns her like the Wardrobe's turntable, on top of the gaze, rub and boop the touch surface already reads
  const touch = {
    onTouchStart: (e: GestureResponderEvent) => { surface.onTouchStart(e); turn.touch.onTouchStart(e); },
    onTouchMove: (e: GestureResponderEvent) => { surface.onTouchMove(e); turn.touch.onTouchMove(e); },
    onTouchEnd: (e: GestureResponderEvent) => { surface.onTouchEnd(e); turn.touch.onTouchEnd(); },
    onTouchCancel: () => { surface.onTouchCancel(); turn.touch.onTouchCancel(); },
  };
  const { pet } = useRoomPrefs();
  const { stage, body } = layout;
  return (
    <>
      <View pointerEvents="none" className="absolute" style={{ left: stage.left, top: stage.top }}>
        <HappiStage motion={motion} size="scene" width={stage.size} cloud={false} yaw={turn.yaw} gear={gear} pet={pet} />
      </View>
      <View className="absolute inset-0" {...touch} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Boop Happi"
        onPress={boop}
        className="absolute"
        style={{
          width: BOOP_TARGET,
          height: BOOP_TARGET,
          left: body.left + body.width / 2 - BOOP_TARGET / 2,
          top: body.top + body.height * BOOP_AT - BOOP_TARGET / 2,
        }}
      />
      {!!say && <SayBubble say={say} heroWidth={layout.width} {...headAnchor(layout.body)} />}
    </>
  );
}
