// The Ready sequence (reward moments, iOS): Energy full -> "Woohoo" reward -> growth progress + Start Adventure ->
// "New adventure started!", over the next trip's world. Plays once per fill; a quiet (crisis-match) fill is stored as
// already seen, so it never plays then. Start Adventure is the only path here that sends; "Not now" marks the moment
// seen and leaves the card's own "Off you go". S3 also stands alone when the card's button sent the trip.
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Modal, Text, useWindowDimensions, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { ConfettiRain } from '@/src/components/animations/ConfettiRain';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { FULL_ENERGY_BAMBOO, nextStage, TRIP_MS } from '../../data/adventureJobs';
import { readyPreview } from '../../data/catalog';
import { STAGE_NAME } from '../../data/coatCatalog';
import type { CompanionSnapshot, EarnKind } from '../../data/source';
import { STAGE_GROW } from '../../data/stageGrow';
import { useAdventureActions } from '../../data/useAdventureActions';
import { BambooIcon } from '../BambooChip';
import { EnergyBar } from '../energy/EnergyBar';
import { TripRail } from '../energy/TripRail';
import { TrailScene } from '../TrailScene';
import { useTimeSlot } from '../useTimeSlot';
import { MomentCard } from './MomentCard';

type Step = 'charged' | 'grow' | 'started';

// soul F5: the moment names what the user did, not what the app counted
const FILLED_BY: Record<EarnKind, string> = {
  checkin: 'Your check-in filled Happi up.',
  catch: 'Catching that thought filled Happi up.',
  calm: 'Your calm minute filled Happi up.',
};

/** 0 -> `to` over `ms`; returns `to` whenever it is not running, so Reduce Motion arriving late never freezes mid-count */
function useCountUp(to: number, ms: number, run: boolean): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    const start = Date.now();
    const id = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / ms);
      setN(Math.round(to * p));
      if (p === 1) clearInterval(id);
    }, 32);
    return () => clearInterval(id);
  }, [to, ms, run]);
  return run ? n : to;
}

export interface ReadyMomentsProps {
  snapshot: CompanionSnapshot;
  /** true once a trip is being sent, from here or from the card; opens or jumps to "New adventure started!", except
   *  while this component's own send is in flight (it moves there itself once the send is `ok`) */
  started: boolean;
  /** called before send(), so the parent keeps this mounted across the Ready -> Away phase change */
  onStart: () => void;
  onClose: () => void;
}

export function ReadyMoments({ snapshot, started, onStart, onClose }: ReadyMomentsProps): React.JSX.Element | null {
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const slot = useTimeSlot();
  const progress = useSharedValue(0); // Happi stands at the trail's start
  const { send, chargeSeen } = useAdventureActions();
  const [step, setStep] = useState<Step>(started ? 'started' : 'charged');
  // hidden locally by every exit, because the parent's gate only drops once chargeSeen's write lands (it can fail offline)
  const [gone, setGone] = useState(false);
  const sending = useRef(false); // our own send is in flight: `started` flips before it resolves, S3 must wait for `ok`
  useEffect(() => {
    if (!started) return;
    setGone(false); // the card's "Off you go" after a "Not now" whose write failed
    if (!sending.current) setStep('started');
  }, [started]);
  const bamboo = useCountUp(FULL_ENERGY_BAMBOO, 700, !reduced && step === 'charged');
  const next = nextStage(snapshot.adventuresCompleted);
  const left = next ? next.at - snapshot.adventuresCompleted : 0;

  useEffect(() => {
    if (step === 'charged') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const say: Record<Step, string> = {
      charged: `Happi is fully charged. Plus ${FULL_ENERGY_BAMBOO} Bamboo.`,
      grow: next ? `${left} more ${left === 1 ? 'Adventure' : 'Adventures'} to become a ${STAGE_NAME[next.stage]}.` : 'Happi is ready to go exploring.',
      started: `New adventure started. Back in ${TRIP_MS / 60_000} minutes.`,
    };
    AccessibilityInfo.announceForAccessibility(say[step]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const finish = (): void => {
    setGone(true);
    onClose();
  };
  const notNow = (): void => {
    if (sending.current) return;
    setGone(true);
    void chargeSeen();
  };
  const start = (): void => {
    if (sending.current) return;
    sending.current = true;
    onStart();
    void send().then((outcome) => {
      sending.current = false;
      if (outcome === 'ok') {
        setStep('started');
        return;
      }
      // a refused send leaves Ready with the moment unseen, which would reopen it forever: mark it seen and close
      void chargeSeen();
      finish();
    });
  };

  if (gone) return null;

  return (
    <Modal visible transparent={false} animationType="fade" onRequestClose={step === 'started' ? finish : notNow}>
      <View className="flex-1" style={{ backgroundColor: HOME_COLORS.story }}>
        <TrailScene
          regionId={snapshot.nextRegion}
          progress={progress}
          slot={slot}
          width={width}
          height={height}
          reducedMotion={reduced}
          grow={STAGE_GROW[snapshot.stage]}
          gear={snapshot.closet.equipped}
        />
        {step === 'charged' && (
          <>
            <ConfettiRain />
            <MomentCard key="charged" title="Woohoo! Happi's fully charged!" cta="Continue" onCta={() => setStep('grow')} ctaDelay={1200}>
              {!!snapshot.filledBy && (
                <Text className="mt-1 text-center text-t-body font-nunito-semibold text-happy-label-2">{FILLED_BY[snapshot.filledBy]}</Text>
              )}
              <EnergyBar value={1} label="Energy full" />
              <View className="mt-3 flex-row items-center gap-1.5 self-center rounded-pill bg-energy-tint px-4 py-2">
                <BambooIcon size={18} />
                <Text className="font-display text-t-sub font-bold text-happy-label" style={{ fontVariant: ['tabular-nums'] }}>+{bamboo} Bamboo</Text>
              </View>
            </MomentCard>
          </>
        )}
        {step === 'grow' && (
          <MomentCard
            key="grow"
            title={next ? 'Happi is growing up a little!' : 'Happi is ready to go exploring.'}
            cta="Start Adventure!"
            onCta={start}
            ctaDelay={600}
            link={{ label: 'Not now', onPress: notNow }}
          >
            {next && (
              <View className="mt-3 rounded-[18px] bg-happy-surface-2 p-3" style={{ borderCurve: 'continuous' }}>
                <Text className="text-t-sub font-nunito-extrabold text-happy-label">Grow into a {STAGE_NAME[next.stage]}</Text>
                <EnergyBar value={snapshot.adventuresCompleted / next.at} label={`${snapshot.adventuresCompleted} of ${next.at} adventures`} />
                <Text className="mt-2 text-t-foot font-nunito-semibold text-happy-label-2">
                  {left} more {left === 1 ? 'Adventure' : 'Adventures'} to become a {STAGE_NAME[next.stage]}!
                </Text>
              </View>
            )}
            <Text className="mt-3 text-center text-t-body font-nunito-semibold text-happy-label-2">Today: {readyPreview(snapshot.nextRegion)}.</Text>
          </MomentCard>
        )}
        {step === 'started' && (
          <MomentCard key="started" title="New adventure started!" cta="Got it!" onCta={finish}>
            <TripRail progress={0} />
            <Text className="mt-3 text-center text-t-body font-nunito-semibold text-happy-label-2">
              Happi will be back in {TRIP_MS / 60_000} minutes with something to share.
            </Text>
          </MomentCard>
        )}
      </View>
    </Modal>
  );
}
