// ponytail: H6 "What's on your mind lately?": one tap advances after 260 ms. Happi holds the same curious pose for every chip
// (it never mirrors distress). "I'm having a really hard time" opens SOS and cancels a pending advance (prototype `live++`).
// Prototype: .agents/onboarding-hatch.html h6() + `.s-h6` / `.tile` CSS.
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { FOCUS } from '../../../domain/hatch';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { ART } from '../art/icons';
import { HatchHappi } from '../primitives/HatchHappi';
import { HatchLink } from '../primitives/HatchLink';
import { HatchStage } from '../primitives/HatchStage';
import { Rise } from '../primitives/Rise';
import { SayBubble } from '../primitives/SayBubble';
import { SvgIcon } from '../primitives/SvgIcon';
import { HatchGrid, HatchTile } from '../primitives/HatchTile';
import { HatchScaffold } from '../shell/HatchScaffold';

const ADVANCE_MS = 260;

export function H6FocusScreen(): React.JSX.Element {
  const flow = useHatchFlow();
  const [picked, setPicked] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const pick = (i: number): void => {
    if (picked !== null || timer.current) return; // `picked` is stale within one frame: the live timer is the real lock
    setPicked(i);
    flow.setFocus(FOCUS[i]);
    timer.current = setTimeout(() => {
      flow.log('focus_picked', { focus: FOCUS[i].t });
      flow.go('h7');
    }, flow.reducedMotion ? 0 : ADVANCE_MS);
  };
  const hardTime = (): void => {
    clearTimeout(timer.current);
    timer.current = undefined;
    setPicked(null);
    flow.openSos();
  };

  const { user } = flow.state;
  return (
    <HatchScaffold
      flush
      hero={
        <HatchStage bleed height={300} hostWidth={134}>
          <SayBubble style={{ alignSelf: 'stretch', marginHorizontal: 16, marginBottom: 6 }}>{`What's on your mind lately${user ? `, ${user}` : ''}?`}</SayBubble>
          <HatchHappi pose={ActingPose.Listen} />
        </HatchStage>
      }
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}
      >
        <Rise n={2}>
          <View role="group" accessibilityLabel="What's on your mind">
            <HatchGrid columns={2} className="mt-4">
              {FOCUS.map((f, i) => (
                <HatchTile
                  key={f.t}
                  label={f.t}
                  tint={f.g}
                  icon={<SvgIcon xml={ART[f.ic]} size={28} />}
                  selected={picked === i}
                  haptic={picked === null} // the pick is locked once made: a late tap does nothing, so it must not buzz
                  onPress={() => pick(i)}
                />
              ))}
            </HatchGrid>
          </View>
        </Rise>
        <Rise n={3}>
          <HatchLink label="I'm having a really hard time" style={{ marginTop: 12 }} onPress={hardTime} />
        </Rise>
      </ScrollView>
    </HatchScaffold>
  );
}
