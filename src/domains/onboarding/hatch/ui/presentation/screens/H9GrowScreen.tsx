// ponytail: H9 (CAP-8) where Happi's growth goes next. The cub glances at the Little panda 900 ms in (immediately under reduced
// motion, like the prototype's wait()). Source: .agents/onboarding-hatch.html h9() + growth CSS.
import React, { useEffect, useRef } from 'react';
import { Text } from 'react-native';
import type { HappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import BeginButton from '@/src/components/BeginButton';
import { HatchStage } from '../primitives/HatchStage';
import { HatchScaffold } from '../shell/HatchScaffold';
import { GrowStrip } from './GrowStrip';

export function H9GrowScreen(): React.JSX.Element {
  const { state: { name }, go, reducedMotion } = useHatchFlow();
  const cub = useRef<HappiGuideMotion>(null);

  useEffect(() => {
    const t = setTimeout(() => cub.current?.look(4, -1.5, 500), reducedMotion ? 0 : 900);
    return () => clearTimeout(t);
  }, [reducedMotion]);

  return (
    <HatchScaffold right="help" backdrop={<HatchStage bleed />} footer={<BeginButton name="Next" onPress={() => go('h10')} />}>
      <GrowStrip cubMotion={cub} />
      <Text className="mt-6 px-8 font-display font-semibold text-t-h text-center text-happy-label" style={{ lineHeight: 29 }}>
        {name} grows with every adventure.
      </Text>
    </HatchScaffold>
  );
}
