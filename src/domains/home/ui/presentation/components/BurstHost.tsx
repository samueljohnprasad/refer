// home.html `homeBurst`: when a check-in or calm minute earns, a ring and six dots fly out from the Today row's badge
// (or the row itself once its badge has gone). Purely decorative, so nothing runs under Reduce Motion, and nothing after a
// crisis match (`quiet`). Once the earn lands, the pieces it paid (Energy bolts, Bamboo stalks) pop out of the same row and
// fly to their counter, after Finch's collect: a small scatter, a staggered flight, a pop and a haptic tick per landing.
import React, { useEffect, useRef, useState } from 'react';
import { View, type HostInstance } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { BoltIcon } from '@/src/components/ui/happy-home/homeIcons';
import { BambooIcon } from '@/src/domains/companion';
import { useSoundEffects } from '@/src/hooks/useSoundEffects';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { subscribe, subscribePaid } from '@/src/lib/rewardChipBus';

const OPEN = Easing.bezier(0.23, 1, 0.32, 1); // --open
const DOTS = [[-30, -26], [28, -30], [-40, 6], [40, 2], [-8, -42], [14, -40]] as const;

function Dot({ t, dx, dy, white }: { t: SharedValue<number>; dx: number; dy: number; white: boolean }): React.JSX.Element {
  const fly = useAnimatedStyle(() => ({
    opacity: 1 - t.value,
    transform: [{ translateX: dx * t.value }, { translateY: dy * t.value }, { scale: 1 - 0.7 * t.value }],
  }));
  // `.fx.dot:nth-child(odd)`: white with an Energy rim, the rest Energy
  return (
    <Animated.View
      className={`absolute -left-1 -top-1 h-2 w-2 rounded-full ${white ? 'bg-white' : 'bg-energy'}`}
      style={[white ? { boxShadow: `0 0 0 1.5px ${HOME_COLORS.energy}` } : null, fly]}
    />
  );
}

function Burst({ x, y }: { x: number; y: number }): React.JSX.Element {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withTiming(1, { duration: 600, easing: OPEN }); }, [t]);
  const ring = useAnimatedStyle(() => ({ opacity: 1 - t.value, transform: [{ scale: 0.2 + 1.5 * t.value }] }));
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: x, top: y }}>
      <Animated.View className="absolute -left-[23px] -top-[23px] h-[46px] w-[46px] rounded-full border-[3px] border-energy" style={ring} />
      {DOTS.map(([dx, dy], i) => <Dot key={i} t={t} dx={dx} dy={dy} white={i % 2 === 0} />)}
    </View>
  );
}

const PIECES = 5;
const STAGGER = 70; // ms between pieces; collect.wav's blips are spaced the same
const FLY = 650;
const SHEET_OUT = 350; // the check-in and calm sheets are still sliding away when the earn lands
const SCATTER = 34;

interface Point { x: number; y: number }
interface Flight { id: number; from: Point; to: Point; energy: boolean }

/** one piece: pops out of the row on its own spoke, then accelerates to the counter and shrinks into it */
function Piece({ i, dx, dy, energy }: { i: number; dx: number; dy: number; energy: boolean }): React.JSX.Element {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(i * STAGGER, withTiming(1, { duration: FLY, easing: Easing.linear })); }, [t, i]);
  const angle = (i / PIECES) * 2 * Math.PI - Math.PI / 2;
  const sx = Math.cos(angle) * SCATTER;
  const sy = Math.sin(angle) * SCATTER;
  const fly = useAnimatedStyle(() => {
    const out = 1 - (1 - Math.min(1, t.value / 0.3)) ** 2;
    const go = Math.max(0, (t.value - 0.3) / 0.7) ** 2;
    return {
      opacity: Math.min(1, t.value * 20, (1 - t.value) * 12),
      transform: [
        { translateX: sx * out * (1 - go) + dx * go },
        { translateY: sy * out * (1 - go) + dy * go },
        { scale: 0.4 + 0.8 * out - 0.5 * go },
      ],
    };
  });
  return (
    <Animated.View className="absolute -left-[10px] -top-[10px]" style={fly}>
      {energy ? <BoltIcon size={20} /> : <BambooIcon size={20} />}
    </Animated.View>
  );
}

/** the counter's answer as the first piece lands */
function Pop({ x, y, energy }: { x: number; y: number; energy: boolean }): React.JSX.Element {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(FLY, withTiming(1, { duration: 500, easing: OPEN })); }, [t]);
  const ring = useAnimatedStyle(() => ({ opacity: t.value === 0 ? 0 : 1 - t.value, transform: [{ scale: 0.3 + 1.2 * t.value }] }));
  return (
    <Animated.View
      className="absolute h-[46px] w-[46px] rounded-full border-[3px]"
      style={[{ left: x - 23, top: y - 23, borderColor: energy ? HOME_COLORS.energy : '#8fbf7a' }, ring]}
    />
  );
}

function FlightFx({ from, to, energy }: Flight): React.JSX.Element {
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, top: 0 }}>
      <View style={{ position: 'absolute', left: from.x, top: from.y }}>
        {Array.from({ length: PIECES }, (_, i) => <Piece key={i} i={i} dx={to.x - from.x} dy={to.y - from.y} energy={energy} />)}
      </View>
      <Pop x={to.x} y={to.y} energy={energy} />
    </View>
  );
}

const centre = (view: HostInstance | null | undefined, root: HostInstance): Promise<Point | null> =>
  new Promise((resolve) => {
    if (!view) { resolve(null); return; }
    view.measureInWindow((x, y, w, h) => root.measureInWindow((rx, ry) => resolve({ x: x + w / 2 - rx, y: y + h / 2 - ry })));
  });

export interface BurstHostProps {
  /** a Today row's badge (or row) per kind, filled by the rows as they mount */
  anchors: React.RefObject<Record<string, HostInstance | null>>;
  /** the view the bursts are positioned inside */
  rootRef: React.RefObject<HostInstance | null>;
  /** where earned Energy and Bamboo fly to */
  boltRef: React.RefObject<HostInstance | null>;
  bambooRef?: React.RefObject<HostInstance | null>;
}

export function BurstHost({ anchors, rootRef, boltRef, bambooRef }: BurstHostProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const { play } = useSoundEffects();
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const nextId = useRef(0);
  // where each kind's row was when it earned: by the time the earn lands the row has re-rendered as done and dropped its anchor
  const sources = useRef<Record<string, Promise<Point | null>>>({});

  useEffect(() => subscribe((hint) => {
    const root = rootRef.current;
    if (hint.quiet || !root) { delete sources.current[hint.sourceId]; return; }
    const at = centre(anchors.current[hint.sourceId], root);
    sources.current[hint.sourceId] = at;
    if (reduced) return;
    void at.then((p) => {
      if (!p) return;
      const id = nextId.current++;
      setBursts((b) => [...b, { id, ...p }]);
      setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 700);
    });
  }), [anchors, rootRef, reduced]);

  useEffect(() => subscribePaid((paid) => {
    const root = rootRef.current;
    const source = sources.current[paid.sourceId];
    if (!root || !source) return;
    delete sources.current[paid.sourceId];
    if (reduced) { // no flight: one tick and the sound still say it counted
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      play('collect');
      return;
    }
    // a full bar pays both: Energy flies first, Bamboo follows
    const targets = [paid.energy > 0 && { ref: boltRef, energy: true }, paid.bamboo > 0 && { ref: bambooRef, energy: false }].filter((x) => !!x);
    targets.forEach(({ ref, energy }, n) => {
      const start = SHEET_OUT + n * (FLY + PIECES * STAGGER);
      setTimeout(() => void Promise.all([source, centre(ref?.current, root)]).then(([from, to]) => {
        if (!from || !to) return;
        const id = nextId.current++;
        setFlights((f) => [...f, { id, from, to, energy }]);
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setTimeout(() => play('collect'), FLY);
        // a soft tick per landing, the last one the success knock
        Array.from({ length: PIECES }, (_, i) => setTimeout(() => void (i === PIECES - 1
          ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
          : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)), FLY + i * STAGGER));
        setTimeout(() => setFlights((f) => f.filter((x) => x.id !== id)), FLY + PIECES * STAGGER + 600);
      }), start);
    });
  }), [rootRef, boltRef, bambooRef, reduced, play]);

  return (
    <>
      {bursts.map((b) => <Burst key={b.id} x={b.x} y={b.y} />)}
      {flights.map((f) => <FlightFx key={f.id} {...f} />)}
    </>
  );
}
