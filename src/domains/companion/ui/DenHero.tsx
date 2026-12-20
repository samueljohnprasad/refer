// Home's hero (FR-28): the Den lit for the time of day, with Happi live in it, or, while she is Away, the Bamboo Trail
// with her walking it. Home composes it in place of today's hero; HomeHeaderBar draws the chip row over it. The phase
// is read from the snapshot, never stored here.
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import type { GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import type { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { ShadowTint } from '@/src/components/ui/happy-scene/rig/shared';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import type { Region } from '../data/catalog';
import { useRoomPrefs } from '../data/roomPrefs';
import type { CompanionSnapshot } from '../data/source';
import { STAGE_GROW } from '../data/stageGrow';
import { useCompanionStage } from '../data/useCompanionSnapshot';
import { useTripEndRefresh } from '../data/useTripEndRefresh';
import { phaseLine } from '../domain/phaseLine';
import type { TimeSlot } from '../domain/timeSlot';
import { denLayout, heroHeight, type DenLayout } from './denLayout';
import { DEFAULT_DEN } from './denPalettes';
import { DenScene } from './DenScene';
import { denShadow } from './dens';
import { LiveHappi } from './LiveHappi';
import { SayBubble } from './SayBubble';
import { headAnchor } from './sayPlacement';
import { TrailScene } from './TrailScene';
import { trailLayout } from './trailLayout';
import { regionLightFor } from './trailLight';
import { useTrailWalk } from './useTrailWalk';

const denOf = (snapshot: CompanionSnapshot | null): typeof DEFAULT_DEN => ({ ...DEFAULT_DEN, ...snapshot?.closet.den });

// the fade holds its full strength under HomeHeaderBar's row, so its glyphs keep 4.5:1 over a bamboo stalk
const HEADER_BAND = 98;
const FADE_HEIGHT = 144;
const FADE_STOPS = [0, HEADER_BAND / FADE_HEIGHT, 1] as const;

interface AwayHeroProps {
  layout: DenLayout;
  slot: TimeSlot;
  reducedMotion: boolean;
  grow: number;
  gear?: Partial<Record<GearSlot, string>>;
  line?: string;
  /** the Region of the trip she is on (story 7.10); null draws the Bamboo Trail's Wander fallback */
  regionId: Region | null;
}

// no touch surface and no Boop button: there is nothing to boop on the trail
function AwayHero({ layout, slot, reducedMotion, grow, gear, line, regionId }: AwayHeroProps): React.JSX.Element {
  const box = trailLayout(layout.width, layout.height);
  const progress = useTrailWalk(!reducedMotion);
  const fade = regionLightFor(regionId ?? 'bamboo', slot).fade;
  return (
    <>
      <TrailScene regionId={regionId} progress={progress} slot={slot} width={layout.width} height={layout.height} reducedMotion={reducedMotion} grow={grow} gear={gear} />
      <LinearGradient colors={fade} locations={FADE_STOPS} pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: FADE_HEIGHT }} />
      {!!line && <SayBubble say={line} heroWidth={layout.width} {...headAnchor({ left: box.left, top: box.top, width: box.size, height: box.size })} />}
    </>
  );
}

interface RoomProps {
  snapshot: CompanionSnapshot | null;
  slot: TimeSlot;
  say?: string;
  poseOverride?: ActingPose | null;
  happiMounted: boolean;
  layout: DenLayout;
  reducedMotion: boolean;
}

function Room({ snapshot, slot, say, poseOverride, happiMounted, layout, reducedMotion }: RoomProps): React.JSX.Element {
  const camera = useSharedValue(0);
  const den = useMemo(() => denOf(snapshot), [snapshot]);
  const { den: theme } = useRoomPrefs();
  return (
    <ShadowTint.Provider value={denShadow(theme, den.rug, slot)}>
      <DenScene den={den} theme={theme} slot={slot} reducedMotion={reducedMotion} camera={camera} />
      {happiMounted && (
        <LiveHappi
          slot={slot}
          poseOverride={poseOverride}
          say={say}
          layout={layout}
          camera={camera}
          reducedMotion={reducedMotion}
          gear={snapshot?.closet.equipped}
        />
      )}
    </ShadowTint.Provider>
  );
}

export interface DenHeroProps {
  /** null before the first sync, and when there is nothing cached: the Den draws from defaults, with no chip */
  snapshot: CompanionSnapshot | null;
  slot: TimeSlot;
  /** Happi's bubble; none, no bubble */
  say?: string;
  poseOverride?: ActingPose | null;
  /** false while the help sheet is open: no Happi is mounted */
  happiMounted: boolean;
}

export function DenHero({ snapshot, slot, say, poseOverride, happiMounted }: DenHeroProps): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const layout = useMemo(() => denLayout(width, heroHeight(height)), [width, height]);
  const { settled, knownTrip, knownStage } = useCompanionStage();
  const away = knownTrip?.phase === 'away';
  useTripEndRefresh(away ? knownTrip.endsAt : null);
  const line = phaseLine(knownTrip, say);
  // The help sheet sends her home: the Den shows, without her, rather than a trail she is not on. Before the cache is
  // read or the first sync lands nothing is known, so the surface stays bare and the room never flashes before the trail.
  const onTrail = away && happiMounted;
  return (
    <View className="overflow-hidden bg-happy-surface-2" style={{ height: layout.height }}>
      {settled && onTrail && (
        <AwayHero
          layout={layout}
          slot={slot}
          reducedMotion={reducedMotion}
          grow={STAGE_GROW[knownStage ?? 'cub']}
          gear={knownTrip.equipped}
          line={line}
          regionId={knownTrip.nextRegion}
        />
      )}
      {settled && !onTrail && (
        <Room snapshot={snapshot} slot={slot} say={line} poseOverride={poseOverride} happiMounted={happiMounted} layout={layout} reducedMotion={reducedMotion} />
      )}
    </View>
  );
}
