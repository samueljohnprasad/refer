// ponytail: H11 (CAP-10) the one reminder ask, after value has been delivered. The preview shows the notification in Happi's voice;
// the REAL system permission prompt (prototype: a simulated iOS alert) appears only after a time tile is picked and "Turn on" is
// tapped. Either path ends onboarding with no further ask. Source: .agents/onboarding-hatch.html h11() + nudge CSS.
import React, { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { TIMES, type TimeId } from '../../../domain/hatch';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { ART } from '../art/icons';
import BeginButton from '@/src/components/BeginButton';
import { HatchHappi } from '../primitives/HatchHappi';
import { HatchLink } from '../primitives/HatchLink';
import { HatchStage } from '../primitives/HatchStage';
import { HatchGrid, HatchTile } from '../primitives/HatchTile';
import { SvgIcon } from '../primitives/SvgIcon';
import { HatchScaffold } from '../shell/HatchScaffold';
import { NudgeNote } from './NudgeNote';

export function H11NudgeScreen(): React.JSX.Element {
  const { state: { name }, setReminder, turnOnReminder, log, finish } = useHatchFlow();
  const [pick, setPick] = useState<TimeId | null>(null);
  const [asking, setAsking] = useState(false); // the system prompt is up: dims the button
  const askingRef = useRef(false); // state lags a frame; two taps in one frame must not ask twice

  const turnOn = async (): Promise<void> => {
    if (!pick || askingRef.current) return;
    askingRef.current = true;
    setAsking(true);
    let allowed: boolean;
    try {
      allowed = await turnOnReminder(pick);
    } catch {
      askingRef.current = false; // the ask failed: hand the buttons back so "Not now" (or another try) still works
      setAsking(false);
      return;
    }
    const choice = allowed ? pick : 'none';
    setReminder(choice);
    log('reminder_choice', { choice, picked: pick, permission: allowed ? 'allowed' : 'denied' });
    finish();
  };
  const notNow = (): void => {
    setReminder('none');
    log('reminder_choice', { choice: 'none' });
    finish();
  };

  return (
    <HatchScaffold
      right="help"
      hero={
        <HatchStage bleed height={360} hostWidth={140}>
          <NudgeNote name={name} />
          <HatchHappi pose={ActingPose.Wave} />
        </HatchStage>
      }
      footer={
        <>
          <BeginButton name="Turn on" disabled={!pick || asking} onPress={() => { void turnOn(); }} />
          <HatchLink label="Not now" disabled={asking} onPress={notNow} />
        </>
      }
    >
      <Text accessibilityRole="header" className="mt-6 font-display font-semibold text-t-title text-center text-happy-label" style={{ lineHeight: 34, letterSpacing: -0.28 }}>
        Want a nudge from {name}?
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Reminder time">
        <HatchGrid columns={3} className="mt-4">
          {TIMES.map((t) => (
            <HatchTile
              key={t.v}
              label={t.t}
              role="radio"
              layout="column"
              selected={pick === t.v}
              icon={<SvgIcon xml={ART[t.ic]} size={28} />}
              onPress={() => setPick(t.v)}
            />
          ))}
        </HatchGrid>
      </View>
    </HatchScaffold>
  );
}
