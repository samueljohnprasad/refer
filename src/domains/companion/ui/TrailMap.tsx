// The Trail map (AC8-AC10): the current Region's 10 stops as a node timeline, a gem on each Find stop, and a footer
// previewing the next Region (a plain greyed thumbnail, nothing to buy). Past Cloud Harbor the map shows it complete
// with nothing current and "Wander" in the footer. The current stop's note follows the live phase. Native modal
// screen (app/tabs/screens/trail-map.tsx) owns the sheet chrome; this is just its content, reading the snapshot itself.
// Look follows BitePal (Mobbin): the sheet sits on the Region's own colour, white 28 pt cards float on it, the progress
// is a big numeral over segments, and each stop ends in its reward (the Find on Happi, the Bamboo the trip paid).
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, useColorScheme, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';
import { SymbolView } from 'expo-symbols';
import { useCSSVariable } from 'uniwind';
import { HAPPY_COLORS } from '@/lib/tokens';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { FaceMark, GemIcon } from '@/src/components/ui/happy-home/homeIcons';
import { GEAR_CROP } from '@/src/components/ui/happy-scene/gearArt';
import { HappiStatic } from '@/src/components/ui/happy-scene/HappiRig';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { returnPay, type Phase } from '../data/adventureJobs';
import { itemById, REGION_NAME, type Region } from '../data/catalog';
import { regionAfter, regionDef } from '../data/regions';
import { trailStopsFor, type TrailStop } from '../data/trailJobs';
import { useCompanionSnapshot } from '../data/useCompanionSnapshot';
import { BambooIcon } from './BambooChip';
import { useTimeSlot } from './useTimeSlot';
import { REGION_HALO } from './worlds/palettes';
import { WorldThumb } from './worlds/WorldThumb';

const NOTE: Record<Phase, string> = {
  charging: 'Next up', ready: 'Ready to go', away: 'Happi is out there now', back: 'Back with a story', returned: 'Next up',
};

const NODE_CLASS: Record<TrailStop['state'], string> = {
  done: 'bg-happy-ink',
  current: 'bg-white',
  next: 'bg-happy-surface-2 border border-happy-sep',
};
const SEGMENT_CLASS: Record<TrailStop['state'], string> = {
  done: 'bg-happy-ink',
  current: 'bg-trail-now',
  next: 'bg-black/10 dark:bg-white/15',
};
const CURVE = { borderCurve: 'continuous' } as const;
const CURRENT_RING = { boxShadow: `0 0 0 3px ${HOME_COLORS.trailNowRing}` };

// the `tpulse` halo: a 7 pt translucent ring that breathes out and back (1.8 s) around the current node. It sits behind the
// node (a sibling drawn first) so the node's white face is not tinted. Under Reduce Motion it never starts and stays hidden,
// leaving the node's static 3 pt ring.
function PulseRing(): React.JSX.Element {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduced) {
      t.value = 0; // the flag arrives async, so a loop started on the first frame may have frozen mid-breath
      return;
    }
    t.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }), -1, true);
    return () => cancelAnimation(t);
  }, [reduced, t]);
  const style = useAnimatedStyle(() => ({ opacity: 0.55 * t.value, transform: [{ scale: 0.86 + 0.14 * t.value }] }));
  return (
    <Animated.View
      pointerEvents="none"
      className="absolute -left-[7px] -top-[7px] h-[58px] w-[58px] rounded-full"
      style={[{ backgroundColor: HOME_COLORS.trailNowRing }, style]}
    />
  );
}

function Node({ stop }: { stop: TrailStop }): React.JSX.Element {
  return (
    <View
      className={`h-11 w-11 items-center justify-center rounded-full ${NODE_CLASS[stop.state]}`}
      style={stop.state === 'current' ? CURRENT_RING : undefined}
    >
      {stop.state === 'done' ? <SymbolView name="checkmark" size={17} tintColor="#ffffff" weight="heavy" /> : stop.state === 'current' ? <FaceMark /> : (
        <Text className="font-display text-t-body text-happy-label-3">{stop.step}</Text>
      )}
    </View>
  );
}

// solid ink below a done stop, a dotted grey line below the rest (`.tcol::after`)
function Connector({ done }: { done: boolean }): React.JSX.Element {
  const rim = (useCSSVariable('--color-happy-rim') as string | undefined) ?? HAPPY_COLORS.rim;
  return (
    <View pointerEvents="none" className="absolute -bottom-5 left-[20.5px] top-12 w-[3px]">
      <Svg width={3} height="100%">
        <Line
          x1={1.5} y1={done ? 0 : 1.5} x2={1.5} y2="100%"
          stroke={done ? HAPPY_COLORS.ink : rim} strokeWidth={3}
          strokeLinecap={done ? 'butt' : 'round'} strokeDasharray={done ? undefined : '0.1 6'}
        />
      </Svg>
    </View>
  );
}

// the stop's reward, BitePal's chip at the row's end: the Find worn by Happi once found, a gem while it still waits
function FindTile({ stop }: { stop: TrailStop }): React.JSX.Element | null {
  const find = stop.find ? itemById(stop.find) : undefined;
  if (!find) return null;
  if (stop.state !== 'done') {
    return <View className="h-10 w-10 items-center justify-center rounded-full bg-happy-surface-2 opacity-70"><GemIcon /></View>;
  }
  return (
    <View className="h-10 w-10 overflow-hidden rounded-full bg-happy-tint">
      <Svg viewBox={GEAR_CROP[find.slot]} width="100%" height="100%">
        <HappiStatic yaw={find.slot === 'back' ? 150 : 24} gear={{ [find.slot]: find.id }} />
      </Svg>
    </View>
  );
}

function BambooCapsule({ amount }: { amount: number }): React.JSX.Element {
  return (
    <View className="h-7 flex-row items-center gap-1 rounded-pill pl-1.5 pr-2.5" style={{ backgroundColor: HOME_COLORS.energyTint }}>
      <BambooIcon size={14} />
      <Text className="text-t-foot font-nunito-extrabold" style={{ color: HOME_COLORS.energyInk }}>+{amount}</Text>
    </View>
  );
}

function subLine(stop: TrailStop, phase: Phase): string {
  const find = stop.find ? itemById(stop.find) : undefined;
  if (stop.state === 'done') return find ? `Found: ${find.name}` : 'Home safe';
  if (stop.state === 'current') return NOTE[phase];
  return find ? 'A Find waits here' : '';
}

function NextPlace({ region }: { region: Region }): React.JSX.Element {
  const slot = useTimeSlot();
  const next = regionAfter(region);
  if (!next) {
    return (
      <View className="mt-4 rounded-[28px] bg-happy-surface p-5" style={CURVE}>
        <Text className="text-t-foot font-nunito-semibold text-happy-label-2">More places soon. Until then Happi wanders somewhere new and brings back Bamboo.</Text>
      </View>
    );
  }
  return (
    <View
      accessible
      accessibilityLabel={`Next place: ${REGION_NAME[next]}. Comes after ${regionDef(region).to} Adventures.`}
      className="mt-4 flex-row items-center gap-4 rounded-[28px] bg-happy-surface p-4"
      style={CURVE}
    >
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="text-t-cap font-nunito-bold uppercase tracking-wide text-happy-label-3">Next place</Text>
        <Text className="font-display text-t-h text-happy-label">{REGION_NAME[next]}</Text>
        <Text className="text-t-foot font-nunito-semibold text-happy-label-2">Opens after Adventure {regionDef(region).to}</Text>
      </View>
      <View className="aspect-[4/3] w-24 overflow-hidden rounded-[18px]" style={CURVE}>
        <WorldThumb region={next} slot={slot} muted />
        <View className="absolute inset-0 items-center justify-center">
          <View className="h-8 w-8 items-center justify-center rounded-full bg-happy-surface">
            <SymbolView name="lock.fill" size={14} tintColor="#a3a3a3" />
          </View>
        </View>
      </View>
    </View>
  );
}

/** the current Region's stops, for whatever `snapshot` is now (the native modal screen reads it itself) */
export function TrailMap(): React.JSX.Element | null {
  const { height } = useWindowDimensions();
  const dark = useColorScheme() === 'dark';
  const slot = useTimeSlot();
  const { snapshot } = useCompanionSnapshot();
  const scroller = useRef<ScrollViewInstance>(null);
  const placed = useRef(false);
  // where the list and the current row sit, both re-measured each mount, so the scroll never uses a stale pair
  const [listY, setListY] = useState<number | null>(null);
  const [currentY, setCurrentY] = useState<number | null>(null);
  const rowY = listY == null || currentY == null ? null : listY + currentY;
  // only scroll when the current stop is below the fold, so the title stays in view for early stops
  const scrollY = rowY != null && rowY > height * 0.55 ? rowY - height * 0.35 : null;
  const place = (): void => {
    if (placed.current || scrollY == null) return;
    placed.current = true;
    scroller.current?.scrollTo({ y: scrollY, animated: false });
  };
  if (!snapshot) return null;
  const { adventuresCompleted, nextRegion, phase } = snapshot;
  const region = nextRegion ?? 'cloud'; // at Wander the map shows Cloud Harbor, all ten stops done, none current
  const stops = trailStopsFor(region, adventuresCompleted);
  const done = stops.filter((s) => s.state === 'done').length;
  // the stage is the Region's pastel halo; in dark appearance it would sit under light text, so the sheet keeps its own
  const stage = dark ? undefined : (REGION_HALO[region] ?? REGION_HALO.bamboo).day;
  return (
    <ScrollView
      ref={scroller} onContentSizeChange={place} showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="automatic" contentContainerClassName="px-4 pb-10 pt-2"
      style={stage ? { backgroundColor: stage } : undefined}
    >
      <View accessible accessibilityLabel={`${REGION_NAME[region]}. ${done} of ${stops.length} done.`} className="mb-5">
        <View className="aspect-[16/9] w-full overflow-hidden rounded-[28px]" style={CURVE}><WorldThumb region={region} slot={slot} /></View>
        <Text className="mt-4 font-display text-t-h text-happy-label">{REGION_NAME[region]}</Text>
        <View className="flex-row items-baseline gap-1.5">
          <Text className="font-display text-happy-label" style={{ fontSize: 44, lineHeight: 50, fontVariant: ['tabular-nums'] }}>{done}</Text>
          <Text className="text-t-sub font-nunito-bold text-happy-label-2">of {stops.length} Adventures</Text>
        </View>
        <View className="mt-1 flex-row gap-1">
          {stops.map((s) => <View key={s.step} className={`h-2 flex-1 rounded-pill ${SEGMENT_CLASS[s.state]}`} />)}
        </View>
      </View>
      <View onLayout={(e) => setListY(e.nativeEvent.layout.y)} className="rounded-[28px] bg-happy-surface px-3 py-2" style={CURVE}>
        {stops.map((stop, i) => {
          const sub = subLine(stop, phase);
          const current = stop.state === 'current';
          const last = i === stops.length - 1;
          return (
            <View
              key={stop.step}
              accessible
              accessibilityLabel={`Adventure ${stop.step}${sub ? `, ${sub}` : ''}${stop.state === 'done' ? `, plus ${returnPay(stop.step - 1)} Bamboo` : ''}`}
              accessibilityState={{ selected: current }}
              className={`flex-row gap-3 rounded-[20px] px-2 py-3 ${current ? 'bg-happy-surface-2' : ''}`}
              onLayout={current ? (e) => setCurrentY(e.nativeEvent.layout.y) : undefined}
            >
              <View className="w-11">
                {current && <PulseRing />}
                <Node stop={stop} />
                {!last && <Connector done={stop.state === 'done'} />}
              </View>
              <View className={`min-h-11 min-w-0 flex-1 flex-row items-center gap-2 ${last || current ? '' : 'border-b border-happy-sep'} -mb-3 pb-3`}>
                <View className="min-w-0 flex-1">
                  <Text className={`text-t-sub font-nunito-extrabold ${stop.state === 'next' ? 'text-happy-label-2' : 'text-happy-label'}`}>Adventure {stop.step}</Text>
                  {sub ? (
                    <Text numberOfLines={1} className={`text-t-foot font-nunito-semibold ${current ? 'text-energy-ink' : 'text-happy-label-3'}`}>{sub}</Text>
                  ) : null}
                </View>
                <FindTile stop={stop} />
                {stop.state === 'done' && <BambooCapsule amount={returnPay(stop.step - 1)} />}
              </View>
            </View>
          );
        })}
      </View>
      <NextPlace region={region} />
    </ScrollView>
  );
}
