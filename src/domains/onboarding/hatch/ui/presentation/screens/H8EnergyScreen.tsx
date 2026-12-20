// ponytail: H8 (CAP-7) "You checked in." The user's check-in fills Happi's energy 0 -> 5/15 and the one-sentence explanation
// lands with the bar (1.3 s), and nowhere earlier. Source: .agents/onboarding-hatch.html h8() + energy CSS.
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion, withDelay, withTiming } from 'react-native-reanimated';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import BeginButton from '@/src/components/BeginButton';
import { HatchHappi } from '../primitives/HatchHappi';
import { HatchStage } from '../primitives/HatchStage';
import { SayBubble } from '../primitives/SayBubble';
import { OPEN } from '../theme/motion';
import { HatchScaffold } from '../shell/HatchScaffold';
import { EnergyCard } from './EnergyCard';
import { EnergyBurst, FlyBolt } from './EnergyFx';
import { useEnergyReveal } from './useEnergyReveal';

// `.explain{animation:rise .45s 1.3s}`: rises 12 px with the bar; reduced motion drops the delay (a .2 s fade)
function explainIn() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ translateY: 12 }] },
    animations: {
      opacity: withDelay(1300, withTiming(1, { duration: 450, easing: OPEN })),
      transform: [{ translateY: withDelay(1300, withTiming(0, { duration: 450, easing: OPEN })) }],
    },
  };
}

export function H8EnergyScreen(): React.JSX.Element {
  const { state: { name }, go, reducedMotion } = useHatchFlow();
  const r = useEnergyReveal();
  const explain = useMemo(() => (reducedMotion ? FadeIn.duration(200).reduceMotion(ReduceMotion.Never) : explainIn), [reducedMotion]);

  return (
    <View className="flex-1">
      <HatchScaffold
        right="help"
        hero={
          <HatchStage bleed height={310} hostWidth={150}>
            <SayBubble style={{ marginBottom: 6 }}>You checked in.</SayBubble>
            <View ref={r.happiRef} collapsable={false} style={{ width: 150 }}>
              <HatchHappi pose={ActingPose.Cheer} motionRef={r.motion} />
            </View>
          </HatchStage>
        }
        footer={<BeginButton name="Next" onPress={() => go('h9')} />}
      >
        <View className="mt-4">
          <EnergyCard count={r.count} pop={r.pop} ariaValue={r.ariaValue} fill={r.fill} hit={r.hit} barRef={r.barRef} />
        </View>
        <Animated.View entering={explain} className="mt-4 px-1">
          <Text className="font-body text-t-body font-semibold text-center text-happy-label-2" style={{ lineHeight: 25 }}>
            Your practice fills {name}'s energy. At 15, {name} goes exploring and brings something back.
          </Text>
        </Animated.View>
      </HatchScaffold>
      {/* the bolt and the burst travel over the whole screen, so they live outside the scrolling main */}
      <View ref={r.overlayRef} collapsable={false} pointerEvents="none" style={StyleSheet.absoluteFill}>
        {r.fly && <FlyBolt from={r.fly.from} to={r.fly.to} />}
        {r.burst && <EnergyBurst x={r.burst.x} y={r.burst.y} />}
      </View>
    </View>
  );
}
