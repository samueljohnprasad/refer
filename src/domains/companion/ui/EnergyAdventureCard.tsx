// The Den's phase-driven Energy and Adventure card, drawn as home.html's `.energy` (advCard + tmap): a white card on the
// lift shadow that floats 28 pt over the Den's lower edge. Charging fills a striped bar; Ready previews today's
// destination; Away shows a clock and a four-leg rail with Happi riding toward a gift; Back opens the Return Story;
// Returned summarises the trip. The Trail row sits inside the card after every phase and opens the Trail map. The
// Return Story auto-opens once an Adventure is Returned and unseen (AD-C25); the Ready moments auto-open once per fill
// while Home is focused (reward moments).
import React, { useEffect, useReducer, useRef, useState } from 'react';
import { Pressable, Text, View, type HostInstance } from 'react-native';
import { router, useIsFocused } from 'expo-router';
import Animated, { Easing, withTiming } from 'react-native-reanimated';
import { SymbolView } from 'expo-symbols';
import { Button } from '@/src/components/ui/Button';
import { LIFT_SHADOW } from '@/src/components/ui/happy-home/homeColors';
import { BoltIcon, FaceMark } from '@/src/components/ui/happy-home/homeIcons';
import { companionReturnAfterGap } from '@/src/domains/exercises/data/loggingEvents';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { nextStage, TRIP_MS } from '../data/adventureJobs';
import { destination, readyPreview, REGION_NAME, type Region } from '../data/catalog';
import { STAGE_NAME } from '../data/coatCatalog';
import { regionDef } from '../data/regions';
import type { CompanionSnapshot } from '../data/source';
import { TRAIL_LENGTH } from '../data/trailJobs';
import { useAdventureActions } from '../data/useAdventureActions';
import { EnergyBar } from './energy/EnergyBar';
import { TripRail } from './energy/TripRail';
import { ReadyMoments } from './moments/ReadyMoments';
import { ReturnStoryOverlay } from './ReturnStoryOverlay';
import { useTimeSlot } from './useTimeSlot';
import { WorldThumb } from './worlds/WorldThumb';

const POP = Easing.bezier(0.34, 1.56, 0.64, 1); // --spring
function popIn() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.92 }] },
    animations: { opacity: withTiming(1, { duration: 450, easing: POP }), transform: [{ scale: withTiming(1, { duration: 450, easing: POP }) }] },
  };
}

const msLeft = (tripEndsAt: string): number => Math.max(0, new Date(tripEndsAt).getTime() - Date.now());

/** ms left, derived from `tripEndsAt` on every render so the first Away render is already right (a seeded state would
 *  read 0 for a frame and send the rail's Happi to the gift and back); the interval only forces the tick, and stops once
 *  the end has passed. */
function useCountdown(tripEndsAt: string | null): number {
  const [, tick] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    if (!tripEndsAt) return;
    const id = setInterval(() => { tick(); if (msLeft(tripEndsAt) === 0) clearInterval(id); }, 1000);
    return () => clearInterval(id);
  }, [tripEndsAt]);
  return tripEndsAt ? msLeft(tripEndsAt) : 0;
}

const clock = (ms: number): string => {
  const total = Math.ceil(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

const ORDINAL = (n: number): string => {
  if (n % 100 >= 11 && n % 100 <= 13) return `${n}th`;
  return `${n}${(['th', 'st', 'nd', 'rd'] as const)[n % 10] ?? 'th'}`;
};

// ponytail: one progress per card. The Trail row is just the way to the map (its pips repeated the bar), and growth
// shows only once the day's Adventure is done, as a bar.
function TrailRow({ adventuresCompleted, nextRegion, onPress }: { adventuresCompleted: number; nextRegion: Region | null; onPress: () => void }): React.JSX.Element {
  const wander = nextRegion === null;
  const region = nextRegion ?? 'cloud'; // the map's scene at Wander: Cloud Harbor, all done
  const pos = adventuresCompleted + 1 - regionDef(region).from + 1;
  const label = wander ? 'Wander · more soon' : `${REGION_NAME[region]} · ${pos} of ${TRAIL_LENGTH}`;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Trail map. ${wander ? 'Wander, more places soon' : `${REGION_NAME[region]}, adventure ${pos} of ${TRAIL_LENGTH}`}`}
      className="mt-3 min-h-12 w-full flex-row items-center gap-3 rounded-[16px] bg-happy-surface-2 px-3.5 active:opacity-60"
      style={{ borderCurve: 'continuous' }}
    >
      <Text className="flex-1 text-t-foot font-nunito-bold text-happy-label-2">{label}</Text>
      <SymbolView name="chevron.right" size={13} tintColor="#a3a3a3" weight="bold" />
    </Pressable>
  );
}

/** Adventures toward the next growth stage; nothing once Grown */
function GrowthBar({ adventuresCompleted }: { adventuresCompleted: number }): React.JSX.Element | null {
  const next = nextStage(adventuresCompleted);
  if (!next) return null;
  return (
    <View className="mt-4">
      <View className="flex-row items-baseline justify-between gap-3">
        <Text className="text-t-foot font-nunito-bold text-happy-label-2">Grows into a {STAGE_NAME[next.stage]}</Text>
        <Text className="text-t-foot font-nunito-bold text-happy-label-3" style={{ fontVariant: ['tabular-nums'] }}>{adventuresCompleted} of {next.at}</Text>
      </View>
      <EnergyBar value={adventuresCompleted / next.at} label={`${adventuresCompleted} of ${next.at} adventures to a ${STAGE_NAME[next.stage]}`} />
    </View>
  );
}

function Heading({ tile, children }: { tile: React.ReactNode; children: React.ReactNode }): React.JSX.Element {
  return (
    <View className="flex-row items-center gap-2">
      {tile}
      <View className="flex-1">{children}</View>
    </View>
  );
}
const Label = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <Text className="text-t-sub font-nunito-extrabold text-happy-label" style={{ lineHeight: 19 }}>{children}</Text>
);
const Sub = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <Text className="text-t-foot font-nunito-semibold text-happy-label-2">{children}</Text>
);
const BoltTile = ({ anchor }: { anchor?: React.Ref<HostInstance> }): React.JSX.Element => (
  <View ref={anchor} collapsable={false} className="h-11 w-11 items-center justify-center rounded-[14px] bg-energy-tint" style={{ borderCurve: 'continuous' }}><BoltIcon size={24} /></View>
);
const FindTile = (): React.JSX.Element => (
  <View className="h-[34px] w-[34px] items-center justify-center rounded-lg bg-happy-tint"><FaceMark /></View>
);

export interface EnergyAdventureCardProps {
  snapshot: CompanionSnapshot | null;
  /** the bolt tile, where earned Energy flies to */
  boltRef?: React.Ref<HostInstance>;
}

export function EnergyAdventureCard({ snapshot, boltRef }: EnergyAdventureCardProps): React.JSX.Element | null {
  const { send, arrive } = useAdventureActions();
  const reduced = useReducedMotion();
  const slot = useTimeSlot();
  const msRemaining = useCountdown(snapshot?.tripEndsAt ?? null);
  const gapLogged = useRef(false);
  const justReturnedAfterGap = snapshot?.justReturnedAfterGap ?? false;
  const [started, setStarted] = useState(false);
  // Home stays mounted under a pushed Practice screen; a fill there must wait for Home, never cover a summary
  const focused = useIsFocused();
  useEffect(() => {
    if (justReturnedAfterGap && !gapLogged.current) {
      gapLogged.current = true;
      companionReturnAfterGap();
    }
  }, [justReturnedAfterGap]);
  if (!snapshot) return null;
  const { phase, energy, energyGoal, adventuresCompleted, storySeen, region, nextRegion } = snapshot;

  let body: React.JSX.Element;
  if (phase === 'charging') {
    const pct = Math.max(0, Math.min(1, energyGoal > 0 ? energy / energyGoal : 0));
    body = (
      <>
        <View className="flex-row items-center gap-3" accessible accessibilityLabel={`${ORDINAL(adventuresCompleted + 1)} adventure. ${energy} of ${energyGoal} energy`}>
          <BoltTile anchor={boltRef} />
          <View className="min-w-0 flex-1">
            <Text className="text-t-foot font-nunito-bold text-happy-label-3">{ORDINAL(adventuresCompleted + 1)} adventure</Text>
            <Text className="font-display text-t-num font-bold leading-10 text-happy-label" style={{ fontVariant: ['tabular-nums'] }}>
              {energy}
              <Text className="text-t-lead font-nunito-bold text-happy-label-3"> / {energyGoal} energy</Text>
            </Text>
          </View>
        </View>
        <EnergyBar value={pct} label={`${energy} of ${energyGoal} energy`} />
      </>
    );
  } else if (phase === 'ready') {
    body = (
      <>
        <Heading tile={<BoltTile anchor={boltRef} />}><Label>Happi is ready to explore.</Label></Heading>
        <Text className="mt-2 text-t-sub font-nunito-semibold text-happy-label-2">Today: {readyPreview(nextRegion)}.</Text>
        <View className="mt-3">
          <Button label="Off you go" size="lg" onPress={() => { setStarted(true); void send().then((outcome) => outcome !== 'ok' && setStarted(false)); }} />
        </View>
      </>
    );
  } else if (phase === 'away') {
    const progress = Math.max(0, Math.min(1, 1 - msRemaining / TRIP_MS));
    body = (
      <>
        <View className="flex-row items-center gap-2">
          <View className="aspect-[4/3] w-14 overflow-hidden rounded-lg border border-happy-sep">
            <WorldThumb region={nextRegion ?? 'bamboo'} slot={slot} />
          </View>
          <View className="flex-1">
            <Label>Exploring {destination(nextRegion)}</Label>
            <Sub>Back with something to share</Sub>
          </View>
          <View className="rounded-pill bg-happy-tint px-3 py-[5px]">
            <Text className="font-display text-t-sub font-bold text-happy-accent dark:text-happy-label" style={{ fontVariant: ['tabular-nums'] }}>{clock(msRemaining)}</Text>
          </View>
        </View>
        <TripRail progress={progress} />
      </>
    );
  } else if (phase === 'back') {
    body = (
      <>
        <Heading tile={<FindTile />}><Label>Happi is back with a story.</Label></Heading>
        <View className="mt-3"><Button label="Hear the story" size="lg" onPress={() => void arrive()} /></View>
      </>
    );
  } else if (justReturnedAfterGap) {
    body = <Heading tile={<BoltTile anchor={boltRef} />}><Label>Welcome back</Label></Heading>;
  } else {
    const from = region ? `the ${REGION_NAME[region]}` : 'somewhere new';
    body = (
      <>
        <Heading tile={<BoltTile anchor={boltRef} />}>
          <Label>Back from {from}</Label>
          <Sub>Practice earns Bamboo now.</Sub>
        </Heading>
        <GrowthBar adventuresCompleted={adventuresCompleted} />
      </>
    );
  }

  const popsIn = (phase === 'ready' || phase === 'back') && !reduced;
  return (
    <>
      <Animated.View key={phase} entering={popsIn ? popIn : undefined} className="mx-4 -mt-7 rounded-[28px] bg-happy-surface p-5" style={{ ...LIFT_SHADOW, borderCurve: 'continuous' }}>
        {body}
        <TrailRow adventuresCompleted={adventuresCompleted} nextRegion={nextRegion} onPress={() => router.push('/tabs/screens/trail-map')} />
      </Animated.View>
      {focused && ((phase === 'ready' && snapshot.chargeSeen === false) || started) && (
        <ReadyMoments snapshot={snapshot} started={started} onStart={() => setStarted(true)} onClose={() => setStarted(false)} />
      )}
      {phase === 'returned' && !storySeen && <ReturnStoryOverlay snapshot={snapshot} onClose={() => {}} />}
    </>
  );
}
