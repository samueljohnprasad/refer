// Growth stage-up (reward moments): the trip that crosses a STAGE_AT threshold gets its own moment after the Find
// card, over the world it walked. One of the two places Success fires (soul F9 deviation, see 04-connection-systems).
import React, { useEffect } from 'react';
import { AccessibilityInfo, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { STAGE_NAME } from '../../data/coatCatalog';
import type { Stage } from '../../data/source';
import { MomentCard } from './MomentCard';

export function StageUpCard({ stage, onDone }: { stage: Stage; onDone: () => void }): React.JSX.Element {
  const title = `Happi grew into a ${STAGE_NAME[stage]}!`;
  const sub = stage === 'little' ? 'New Coats are open in the Wardrobe.' : 'Bigger steps, same Happi.';
  useEffect(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    AccessibilityInfo.announceForAccessibility(`${title} ${sub}`);
  }, [title, sub]);
  return (
    <MomentCard title={title} cta="Lovely" onCta={onDone} ctaDelay={800}>
      <Text className="mt-1 text-center text-t-body font-nunito-semibold text-happy-label-2">{sub}</Text>
    </MomentCard>
  );
}
