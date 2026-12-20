// ponytail: H2 choose your egg, exact from .agents/onboarding-hatch.html (CSS 130-150, JS 528-544). Copy: screens.md H2.
// The first egg is preselected, so "Hatch egg" works with zero picks; the page wash and the ring recolour live (CAP-1).
// The H1 grove runs full screen behind it (no Happi yet), re-tinting with the picked egg.
import React from 'react';
import { Text } from 'react-native';
import { EGGS } from '../../../domain/hatch';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import BeginButton from '@/src/components/BeginButton';
import { HatchStage } from '../primitives/HatchStage';
import { HatchScaffold } from '../shell/HatchScaffold';
import { EggRing } from './EggRing';

export function H2EggScreen(): React.JSX.Element {
  const { state, go, log } = useHatchFlow();
  const hatch = (): void => {
    log('egg_picked', { color: state.egg.id, default_kept: state.egg.id === EGGS[0].id ? 'yes' : 'no' });
    go('h3');
  };
  return (
    <HatchScaffold backdrop={<HatchStage bleed />} footer={<BeginButton name="Hatch egg" onPress={hatch} />}>
      <Text accessibilityRole="header" className="mt-2 font-display font-semibold text-t-title leading-[34px] text-happy-label text-center" style={{ letterSpacing: -0.28 }}>
        Choose your egg
      </Text>
      <Text className="font-body mt-2 mb-3 text-t-body font-semibold text-happy-label-2 text-center">
        Pick a colour. You can change it later.
      </Text>
      <EggRing />
    </HatchScaffold>
  );
}
