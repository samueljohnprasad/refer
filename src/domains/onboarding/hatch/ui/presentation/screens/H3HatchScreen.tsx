// ponytail: H3 the hatch, exact from .agents/onboarding-hatch.html (CSS 152-187, JS 546-561). Copy: screens.md H3 ("Hello." only).
// Timeline (ms): 0-1400 egg wobbles, shakes (800), cracks (800), crouches (1160) · 1400 shell bursts, cub emerges (600), buzz, welcome pose,
// gaze on the shell · 2000 gaze turns to you (400) · 2400 "Hello." (350) · 3400 go('h4'). The CSS animations start with the mount, and
// every timer is cleared on unmount so a screen change can never be followed by a late step. Reduced motion shows the final frame.
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import type { HappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { HatchHappi } from '../primitives/HatchHappi';
import { Rise } from '../primitives/Rise';
import { SayBubble } from '../primitives/SayBubble';
import { HatchScaffold } from '../shell/HatchScaffold';
import { buzz } from '../theme/haptics';
import { HatchBackdrop, HatchBurst } from './HatchBurstFx';
import { HatchEggBurst } from './HatchEggBurst';
import { SPRING_EASE } from './hatchEase';

const EMERGE = {
  animationName: { from: { opacity: 0, transform: [{ translateY: 40 }, { scale: 0.6 }] }, to: { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }] } },
  animationDuration: '600ms', animationDelay: '1400ms', animationTimingFunction: SPRING_EASE, animationFillMode: 'both',
} as const;
const LAND = {
  animationName: {
    '0%': { transform: [{ scaleX: 1 }, { scaleY: 1 }] }, '35%': { transform: [{ scaleX: 1.1 }, { scaleY: 0.9 }] },
    '70%': { transform: [{ scaleX: 0.97 }, { scaleY: 1.03 }] }, '100%': { transform: [{ scaleX: 1 }, { scaleY: 1 }] },
  },
  animationDuration: '500ms', animationDelay: '1900ms', animationTimingFunction: 'ease-out', animationFillMode: 'both',
} as const;

export function H3HatchScreen(): React.JSX.Element {
  const { state: { egg }, go, log, reducedMotion: still } = useHatchFlow();
  const cub = useRef<HappiGuideMotion>(null);
  const [hello, setHello] = useState(false);
  // timers outlive renders on purpose: the flow callbacks are read at fire time, the timeline runs once per mount
  const api = useRef({ go, log });
  api.current = { go, log };

  useEffect(() => {
    const ids: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void): void => { ids.push(setTimeout(fn, ms)); };
    // the prototype's `role=status`: iOS VoiceOver ignores accessibilityLiveRegion, so say it outright (Android's live region announces itself)
    const sayHello = (): void => { setHello(true); if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility('Hello.'); };
    if (still) {
      sayHello();
      api.current.log('hatched');
      at(1000, () => api.current.go('h4'));
    } else {
      at(1400, () => {
        buzz();
        cub.current?.setPose(ActingPose.Welcome);
        cub.current?.nudge('gx', -3, 1);
        cub.current?.nudge('gy', -2, 1);
      });
      at(2000, () => { cub.current?.nudge('gx', 0, 400); cub.current?.nudge('gy', 0.5, 400); });
      at(2400, () => { sayHello(); api.current.log('hatched'); });
      at(3400, () => api.current.go('h4'));
    }
    return () => ids.forEach(clearTimeout);
  }, [still]);

  return (
    <HatchScaffold flush>
      <Rise n={0} className="flex-1">
        <View className="flex-1 min-h-[520px] overflow-hidden">
          <HatchBackdrop c={egg.c} still={still} />
          <Animated.View className="absolute left-1/2 -ml-28 bottom-[104px] w-56" style={[still ? null : { opacity: 0 }, still ? null : EMERGE]}>
            <Animated.View style={[{ transformOrigin: '50% 100%' }, still ? null : LAND]}>
              <HatchHappi stay width={224} pose={still ? ActingPose.Welcome : ActingPose.Rest} motionRef={cub} />
            </Animated.View>
          </Animated.View>
          <HatchEggBurst c={egg.c} still={still} />
          <HatchBurst still={still} />
          {/* the live region is this always-mounted wrapper: Android only announces changes inside a view that already exists */}
          <View pointerEvents="none" accessibilityLiveRegion="polite" className="absolute inset-x-0 bottom-[408px] items-center">
            {hello && (
              <SayBubble large instant duration={350} style={{ marginTop: 0, marginBottom: 0 }} accessibilityRole="text">
                Hello.
              </SayBubble>
            )}
          </View>
        </View>
      </Rise>
    </HatchScaffold>
  );
}
