// ponytail: H9's growth strip (prototype `.grow` / `.strip` / `.stg`). Cub (you are here) -> Little panda (7 adventures) in full
// colour -> Young and Grown as silhouettes (brightness 0 at 15%, frozen on their final pose frame). Each stage stands up off the
// floor in turn like a pop-up book: rotateX -86 -> 0 on a spring from its feet, staggered 80 ms. Reduced motion = a short fade.
import React, { useMemo } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, ReduceMotion, withDelay, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Ellipse, Line } from 'react-native-svg';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import type { HappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import { ActingPose, type PoseKey } from '@/src/components/ui/happy-scene/happiPoses';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { HatchHappi } from '../primitives/HatchHappi';
import { eggTints, LIFT, mix } from '../theme/eggTheme';
import { SPRING } from '../theme/motion';

interface StageDef {
  grow: number;
  pose: PoseKey;
  /** `--w`, capped at 18vw */
  w: number;
  label: string;
  tag?: { text: string; here: boolean };
  /** a silhouette has no label and sits 42 up (its own padding-bottom) */
  silhouette?: boolean;
}
const STAGES: readonly StageDef[] = [
  { grow: 0, pose: ActingPose.Rest, w: 56, label: 'Cub', tag: { text: 'you are here', here: true } },
  { grow: 0.34, pose: ActingPose.Proud, w: 74, label: 'Little panda', tag: { text: '7 adventures', here: false } },
  { grow: 0.68, pose: ActingPose.Rest, w: 78, label: 'Young panda', silhouette: true },
  { grow: 1, pose: ActingPose.Proud, w: 90, label: 'Grown', silhouette: true },
];
// ponytail: plain opacity, not `filter: brightness(0)`: iOS rasterises the filter into a visible square tile
const SILHOUETTE = { opacity: 0.18 } as const;

function standUp(delay: number) {
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ perspective: 600 }, { rotateX: '-86deg' }] },
      animations: {
        opacity: withDelay(delay, withTiming(1, { duration: 180, easing: SPRING })), // visible by 30% of the run
        transform: [{ perspective: 600 }, { rotateX: withDelay(delay, withTiming('0deg', { duration: 600, easing: SPRING })) }],
      },
    };
  };
}

function Stage({ def, index, cap, cubMotion }: { def: StageDef; index: number; cap: number; cubMotion: React.Ref<HappiGuideMotion> }): React.JSX.Element {
  const { reducedMotion } = useHatchFlow();
  const entering = useMemo(() => (reducedMotion ? FadeIn.duration(200).reduceMotion(ReduceMotion.Never) : standUp(index * 80)), [reducedMotion, index]);
  const sil = !!def.silhouette;
  return (
    <Animated.View
      entering={entering}
      accessible={sil}
      accessibilityRole={sil ? 'image' : undefined}
      accessibilityLabel={sil ? def.label : undefined}
      className="items-center"
      style={{ transformOrigin: '50% 100%', paddingBottom: sil ? 42 : 0 }}
    >
      <HatchHappi
        pose={def.pose}
        grow={def.grow}
        width={Math.min(def.w, cap)}
        stay
        frozen={sil}
        motionRef={index === 0 ? cubMotion : undefined}
        style={sil ? SILHOUETTE : undefined}
      />
      {!sil && <Text className="font-body mt-2 text-t-foot font-extrabold text-happy-label" style={{ lineHeight: 15 }}>{def.label}</Text>}
      {def.tag && (
        <View className="mt-1 px-2 py-0.5 rounded-pill" style={{ backgroundColor: def.tag.here ? C.ink : '#fff4d8' }}>
          <Text className="font-body text-[11px] font-extrabold" style={{ color: def.tag.here ? '#ffffff' : '#8a5a00' }}>{def.tag.text}</Text>
        </View>
      )}
    </Animated.View>
  );
}

export function GrowStrip({ cubMotion }: { cubMotion: React.Ref<HappiGuideMotion> }): React.JSX.Element {
  const { state: { egg } } = useHatchFlow();
  const { width } = useWindowDimensions();
  const tints = useMemo(() => eggTints(egg.c), [egg.c]);
  return (
    <View className="mt-8 rounded-[32px]" style={[{ backgroundColor: '#ffffff' }, LIFT]}>
      <View className="rounded-[32px] overflow-hidden pt-16 px-2 pb-4">
        <LinearGradient colors={[tints.growTop, '#ffffff']} locations={[0, 0.7]} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
        {/* the prototype's `border-radius:50%` hill: a true ellipse, not a stadium */}
        <View pointerEvents="none" style={{ position: 'absolute', left: '-20%', right: '-20%', bottom: 58, height: 90 }}>
          <Svg width="100%" height="100%">
            <Ellipse cx="50%" cy="50%" rx="50%" ry="50%" fill={mix('#bfe3cf', '#ffffff', 0.55)} />
          </Svg>
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: '10%', right: '8%', bottom: 96, height: 2 }}>
          <Svg width="100%" height={2}>
            <Line x1={0} y1={1} x2={1000} y2={1} stroke={C.rim} strokeWidth={2} strokeDasharray="6 6" />
          </Svg>
        </View>
        <View className="flex-row items-end justify-between gap-1.5">
          {STAGES.map((def, i) => <Stage key={def.label} def={def} index={i} cap={width * 0.18} cubMotion={cubMotion} />)}
        </View>
      </View>
    </View>
  );
}
