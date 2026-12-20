// ponytail: one Happi figure for every hatch screen (prototype `cub()` / `.host`). A hatchling is a Cub (grow 0), its chest heart
// is the egg colour, the thought cloud is hidden. Steps aside (opacity 0, scale .96, 200 ms) while a field is focused
// unless `stay`. Screens drive it through `motionRef` (setPose / look / nudge / nod), mirroring `Happi.set/look/nod`.
import React, { useEffect, useImperativeHandle, useRef } from 'react';
import Animated from 'react-native-reanimated';
import type { StyleProp, ViewStyle } from 'react-native';
import { HappiStage, type HappiStageProps } from '@/src/components/ui/happy-scene/HappiStage';
import { useHappiGuideMotion, type HappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import { ActingPose, type PoseKey } from '@/src/components/ui/happy-scene/happiPoses';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { CSS_OPEN } from '../theme/motion';
import { useStageHost } from './HatchStage';

export interface HatchHappiProps {
  pose?: PoseKey;
  /** life stage: cub 0 (default), little .34, young .68, grown 1 */
  grow?: number;
  /** keep showing while a field is focused instead of stepping aside (e.g. the H1 logo and the H3 hatchling) */
  stay?: boolean;
  /** no clock, final pose frame only (prototype `still()`: the H9 young/grown silhouettes) */
  frozen?: boolean;
  /** px; default = the enclosing HatchStage's hostWidth, else 170 */
  width?: number;
  size?: HappiStageProps['size'];
  motionRef?: React.Ref<HappiGuideMotion>;
  style?: StyleProp<ViewStyle>;
}

export function HatchHappi({
  pose = ActingPose.Rest, grow = 0, stay = false, frozen = false, width, size = 'body', motionRef, style,
}: HatchHappiProps): React.JSX.Element {
  const { state: { egg }, typing, reducedMotion } = useHatchFlow();
  const stage = useStageHost();
  const motion = useHappiGuideMotion({ pose, grow, frozen });
  useImperativeHandle(motionRef, () => motion);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    motion.setPose(pose);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pose]);

  const hidden = typing && !stay;
  return (
    <Animated.View
      accessible={false}
      accessibilityElementsHidden
      style={[
        {
          marginBottom: stage ? 14 : 0,
          opacity: hidden ? 0 : 1,
          transform: [{ scale: hidden ? 0.96 : 1 }],
          transitionProperty: reducedMotion ? 'opacity' : ['opacity', 'transform'], transitionDuration: '200ms', transitionTimingFunction: CSS_OPEN,
        },
        style,
      ]}
    >
      <HappiStage motion={motion} size={size} width={width ?? stage?.width ?? 170} heartColor={egg.c} cloud={false} />
    </Animated.View>
  );
}
