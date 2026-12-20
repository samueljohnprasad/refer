// ponytail: H7 first check-in: one mood word, optional note, Save. Save is the activation event (logged here).
// Prototype: .agents/onboarding-hatch.html h7(). The cub glances at the picked word; it hides while the note field is open.
import React, { useRef, useState } from 'react';
import type { HappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import BeginButton from '@/src/components/BeginButton';
import { HatchField } from '../primitives/HatchField';
import { HatchHappi } from '../primitives/HatchHappi';
import { HatchStage } from '../primitives/HatchStage';
import { SayBubble } from '../primitives/SayBubble';
import { HatchScaffold } from '../shell/HatchScaffold';
import { WordOrbs } from './WordOrbs';

const NOTE_LABEL = 'Anything about it? (optional)';

export function H7CheckinScreen(): React.JSX.Element {
  const flow = useHatchFlow();
  const [word, setWord] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const motion = useRef<HappiGuideMotion>(null);

  const pick = (w: string, i: number): void => {
    setWord(w);
    flow.setWord(w);
    motion.current?.look((i - 2) * 1.6, 2.5);
  };
  const save = (): void => {
    const trimmed = note.trim();
    flow.setNote(trimmed);
    flow.log('checkin_saved', { word, has_note: trimmed ? 'yes' : 'no' });
    flow.go('h8');
  };

  return (
    <HatchScaffold
      right="help"
      hero={
        <HatchStage bleed height={330} hostWidth={134}>
          <SayBubble style={{ alignSelf: 'stretch', marginHorizontal: 16, marginBottom: 6 }}>{"Let's start small. How's right now?"}</SayBubble>
          <HatchHappi pose={ActingPose.Rest} motionRef={motion} />
        </HatchStage>
      }
      footer={<BeginButton name="Save" disabled={!word} onPress={save} />}
    >
      <WordOrbs value={word} onPick={pick} />
      <HatchField
        multiline
        className="mt-3"
        value={note}
        onChangeText={setNote}
        placeholder={NOTE_LABEL}
        accessibilityLabel={NOTE_LABEL}
      />
    </HatchScaffold>
  );
}
