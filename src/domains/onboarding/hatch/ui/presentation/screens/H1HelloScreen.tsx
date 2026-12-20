// H1 hello, from .agents/onboarding-hatch.html (CSS 115-128, JS 514-526), cut to one focal point: Happi in his world. The scene
// runs edge to edge from the top of the screen (under the status bar) down to the title, like the full-bleed welcome heroes in
// Reddit/Headway; the copy sits on the page below it. No drifting eggs, no tagline (the disclaimer already says what Happy is),
// no card around the caption (HIG deference). The title writes itself in (WriteIn, .25 s), the caption rises after it.
import React from 'react';
import { Text, View } from 'react-native';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { HatchStage } from '../primitives/HatchStage';
import { HatchHappi } from '../primitives/HatchHappi';
import BeginButton from '@/src/components/BeginButton';
import { HatchLink } from '../primitives/HatchLink';
import { Rise } from '../primitives/Rise';
import { HatchScaffold } from '../shell/HatchScaffold';
import { WriteIn } from './WriteIn';

export function H1HelloScreen(): React.JSX.Element {
  const { go, requestSignIn } = useHatchFlow();

  return (
    <HatchScaffold
      flush
      hero={
        <HatchStage bleed hostWidth={200}>
          <HatchHappi stay pose={ActingPose.Wave} />
        </HatchStage>
      }
      footer={
        <>
          <BeginButton name="Hatch your panda" onPress={() => go('h2')} />
          <HatchLink label="I have a backup" onPress={requestSignIn} />
        </>
      }
    >
      <View className="px-4 pt-6 items-center">
        <WriteIn delay={250}>
          <Text accessibilityRole="header" className="font-display font-semibold text-happy-label text-center" style={{ fontSize: 44, lineHeight: 44, letterSpacing: -0.44 }}>
            Happi
          </Text>
        </WriteIn>
        <Rise n={3}>
          <Text className="mt-3 max-w-62.5 font-body text-t-foot font-semibold text-happy-label-2 text-center">
            Happy helps you practise CBT skills. It isn't therapy and doesn't replace professional care.
          </Text>
        </Rise>
      </View>
    </HatchScaffold>
  );
}
