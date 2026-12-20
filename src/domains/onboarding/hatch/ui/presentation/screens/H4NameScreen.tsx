// ponytail: H4 "What will you call your panda?": name prefilled "Happi", optional pronouns, Shuffle / Next.
// Prototype: .agents/onboarding-hatch.html h4() + `.s-h4` CSS. The cub is not `stay`: it steps aside while the field is focused.
import React, { useRef, useState } from 'react';
import { Text } from 'react-native';
import { DEFAULT_NAME, NAMES } from '../../../domain/hatch';
import type { HappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { HatchButton, HatchDuo } from '../primitives/HatchButton';
import { HatchField } from '../primitives/HatchField';
import { HatchHappi } from '../primitives/HatchHappi';
import { HatchStage } from '../primitives/HatchStage';
import { HatchScaffold } from '../shell/HatchScaffold';
import { EggShellHalf } from './EggShellHalf';
import { PronounChips } from './PronounChips';

export function H4NameScreen(): React.JSX.Element {
  const flow = useHatchFlow();
  const { egg, pronouns } = flow.state;
  const [name, setName] = useState(flow.state.name);
  const motion = useRef<HappiGuideMotion>(null);
  const canNext = name.trim().length > 0;

  const shuffle = (): void => {
    const options = NAMES.filter((n) => n !== name.trim());
    setName(options[Math.floor(Math.random() * options.length)]);
    motion.current?.nod();
  };
  const next = (): void => {
    const picked = name.trim();
    flow.setName(picked);
    flow.log('named', { name: picked, pronouns, default_kept: picked === DEFAULT_NAME ? 'yes' : 'no' });
    flow.go('h6');
  };

  return (
    <HatchScaffold
      hero={
        <HatchStage bleed height={300} hostWidth={176}>
          <EggShellHalf color={egg.c} />
          <HatchHappi pose={ActingPose.Content} motionRef={motion} />
        </HatchStage>
      }
      footer={
        <HatchDuo>
          <HatchButton label="Shuffle" variant="ghost" onPress={shuffle} />
          <HatchButton label="Next" disabled={!canNext} onPress={next} />
        </HatchDuo>
      }
    >
      <Text
        accessibilityRole="header"
        className="mt-6 font-display font-semibold text-t-title text-center text-happy-label"
        style={{ lineHeight: 34, letterSpacing: -0.28 }}
      >
        What will you call your panda?
      </Text>
      <Text className="font-body mt-2 text-t-body font-semibold text-center text-happy-label-2">You can change this later.</Text>
      <HatchField
        className="mt-4"
        value={name}
        onChangeText={setName}
        maxLength={20}
        autoComplete="off"
        returnKeyType="next"
        onSubmitEditing={() => canNext && next()}
        accessibilityLabel="Panda name"
      />
      <PronounChips value={pronouns} onChange={flow.setPronouns} />
    </HatchScaffold>
  );
}
