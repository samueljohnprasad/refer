// Finch's in-between reward screens (Mobbin: Finch day streak, 3-day milestone, Three Stars Earned): a flat coloured
// stage, slow sunburst rays behind Happi, one big line, a white tactile button. Streaks are gentle: a gap welcomes back,
// nothing is ever "lost". Reduce Motion stills the rays and drops the confetti; layout animations follow the system.
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withTiming, ZoomIn } from 'react-native-reanimated';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import * as Haptics from 'expo-haptics';
import { ConfettiRain } from '@/src/components/animations/ConfettiRain';
import { Button } from '@/src/components/ui/Button';
import { HappiStatic } from '@/src/components/ui/happy-scene/HappiRig';
import { BambooIcon } from '@/src/domains/companion';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import type { Moment } from '@/src/lib/momentBus';

const DAY_BG = ['#7B76C9', '#3D9BE9', '#EE7B4B', '#3FB1A0', '#E2678D', '#4A8FD9', '#6FA35B']; // Sunday first, a new colour each day
const MILESTONE_BG = '#3D9BE9';
const CLAIM_BG = '#F6ECCF';
const DAILIES_BG = '#6FA35B';
const TICK = '#FBE59A';
const TICK_INK = '#9a7414';
const SHADE = 'rgba(0,0,0,0.14)';
const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MILESTONE_LINE: Record<number, string> = {
  3: 'Every step counts. Celebrate this milestone!',
  7: 'A whole week of showing up. I’m so proud of us!',
  14: 'Two weeks together. Look how far we’ve come!',
  30: 'A month of caring for yourself. Wow!',
};

const pt = (r: number, deg: number): string => `${(r * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(r * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
const WEDGES = Array.from({ length: 12 }, (_, i) => `M0 0L${pt(150, i * 30)}L${pt(150, i * 30 + 15)}Z`).join('');
const SUN = `${Array.from({ length: 28 }, (_, i) => `${i ? 'L' : 'M'}${pt(i % 2 ? 84 : 100, i * (360 / 28))}`).join('')}Z`;

function Rays({ size = 620, color = '#ffffff' }: { size?: number; color?: string }): React.JSX.Element {
  const reduced = useReducedMotion();
  const turn = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    turn.value = withRepeat(withTiming(360, { duration: 60_000, easing: Easing.linear }), -1);
    return () => cancelAnimation(turn);
  }, [reduced, turn]);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: '50%', top: '50%', width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }, spin]}
    >
      <Svg width={size} height={size} viewBox="-100 -100 200 200" accessible={false}>
        <Defs>
          <RadialGradient id="ray" cx={0} cy={0} r={100} gradientUnits="userSpaceOnUse">
            <Stop offset={0} stopColor={color} stopOpacity={0.3} />
            <Stop offset={1} stopColor={color} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="glow" cx={0} cy={0} r={42} gradientUnits="userSpaceOnUse">
            <Stop offset={0} stopColor={color} stopOpacity={0.35} />
            <Stop offset={1} stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Path d={WEDGES} fill="url(#ray)" />
        <Circle r={42} fill="url(#glow)" />
      </Svg>
    </Animated.View>
  );
}

function Happi({ size = 170 }: { size?: number }): React.JSX.Element {
  return (
    <Svg viewBox="16 -18 228 270" width={size} height={(size * 270) / 228} accessible={false}>
      <HappiStatic />
    </Svg>
  );
}

/** the rays turn behind whatever pops in here */
function Hero({ children, rayColor }: { children: React.ReactNode; rayColor?: string }): React.JSX.Element {
  return (
    <View className="items-center justify-center">
      <Rays color={rayColor} />
      <Animated.View entering={ZoomIn.springify().damping(11)}>{children}</Animated.View>
    </View>
  );
}

function Stage({ bg, button, onDone, confetti, children }: {
  bg: string; button: string; onDone: () => void; confetti?: boolean; children: React.ReactNode;
}): React.JSX.Element {
  const { top, bottom } = useSafeAreaInsets();
  useEffect(() => { void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }, []);
  return (
    <View accessibilityViewIsModal className="flex-1 overflow-hidden px-6" style={{ backgroundColor: bg, paddingTop: top + 24, paddingBottom: bottom + 16 }}>
      <View className="flex-1 items-center justify-center">{children}</View>
      <Button label={button} onPress={onDone} variant="secondary" faceColor="#ffffff" rimColor="rgba(0,0,0,0.16)" faceStrokeWidth={0} haptic="medium" />
      {confetti && <ConfettiRain />}
    </View>
  );
}

function Count({ n, ink = '#ffffff' }: { n: number; ink?: string }): React.JSX.Element {
  return (
    <View accessible accessibilityLabel={`${n} day streak`} className="mt-2 items-center">
      <Text className="font-nunito-extrabold" style={{ color: ink, fontSize: 96, lineHeight: 104, fontVariant: ['tabular-nums'] }}>{n}</Text>
      <Text className="font-nunito-extrabold" style={{ color: ink, fontSize: 24, letterSpacing: 1, marginTop: -6 }}>DAY STREAK</Text>
    </View>
  );
}

function Week({ week, today }: { week: boolean[]; today: number }): React.JSX.Element {
  return (
    <View className="mt-7 w-full flex-row justify-between rounded-[20px] px-3 py-3" style={{ backgroundColor: SHADE, borderCurve: 'continuous' }}>
      {week.map((on, i) => (
        <View key={i} accessible accessibilityLabel={`${DAY_NAMES[i]}, ${on ? 'visited' : 'not visited'}`} className="items-center gap-2">
          <Text className="font-nunito-bold text-[13px]" style={{ color: 'rgba(255,255,255,0.8)' }}>{LETTERS[i]}</Text>
          {on ? (
            <Animated.View
              entering={i === today ? ZoomIn.delay(450).springify().damping(9) : undefined}
              className="h-9 w-9 items-center justify-center rounded-full"
              style={{ backgroundColor: TICK }}
            >
              <SymbolView name="checkmark" size={15} weight="heavy" tintColor={TICK_INK} />
            </Animated.View>
          ) : (
            <View className="h-9 w-9 rounded-full" style={{ backgroundColor: SHADE }} />
          )}
        </View>
      ))}
    </View>
  );
}

function Bubble({ text }: { text: string }): React.JSX.Element {
  return (
    <Animated.View entering={FadeInDown.delay(250)} className="mb-6 self-stretch">
      <View className="rounded-[22px] bg-white px-5 py-3.5" style={{ borderCurve: 'continuous' }}>
        <Text className="font-nunito-bold text-[17px] leading-[23px] text-happy-label">{text}</Text>
      </View>
      <View className="ml-8 h-4 w-4 bg-white" style={{ marginTop: -8, transform: [{ rotate: '45deg' }] }} />
    </Animated.View>
  );
}

function useCountUp(to: number): number {
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduced) { setN(to); return; }
    const step = Math.max(1, Math.ceil(to / 18));
    const id = setInterval(() => setN((v) => Math.min(to, v + step)), 45);
    return () => clearInterval(id);
  }, [to, reduced]);
  return n;
}

function StreakMoment({ m, onDone }: { m: Extract<Moment, { kind: 'streak' }>; onDone: () => void }): React.JSX.Element {
  const lead = m.restarted
    ? 'Good to see you. A fresh run starts today.'
    : m.count === 1
      ? 'Great job! Open the app each day to grow your self-care streak with Happi.'
      : 'Open the app and visit Happi every day to keep your self-care streak going!';
  return (
    <Stage bg={DAY_BG[m.today]} button="Let’s go!" onDone={onDone}>
      <Hero><Happi /></Hero>
      <Count n={m.count} />
      <Week week={m.week} today={m.today} />
      <Text className="mt-5 text-center font-nunito-bold text-[17px] leading-[23px] text-white">{lead}</Text>
    </Stage>
  );
}

function MilestoneMoment({ m, onDone }: { m: Extract<Moment, { kind: 'milestone' }>; onDone: () => void }): React.JSX.Element {
  return (
    <Stage bg={MILESTONE_BG} button="Let’s gooo!" onDone={onDone} confetti>
      <Bubble text={MILESTONE_LINE[m.count] ?? 'Look at you go. Let’s celebrate!'} />
      <Hero>
        <View className="items-center justify-center" style={{ width: 230, height: 230 }}>
          <Svg viewBox="-100 -100 200 200" width={230} height={230} style={{ position: 'absolute' }} accessible={false}>
            <Path d={SUN} fill="#F8D35E" stroke="#F8D35E" strokeWidth={12} strokeLinejoin="round" />
            <Circle r={70} fill={TICK} />
          </Svg>
          <Happi size={150} />
        </View>
      </Hero>
      <Count n={m.count} />
    </Stage>
  );
}

function ClaimMoment({ m, onDone }: { m: Extract<Moment, { kind: 'claim' }>; onDone: () => void }): React.JSX.Element {
  const n = useCountUp(m.bamboo);
  return (
    <Stage bg={CLAIM_BG} button="Collect" onDone={onDone} confetti>
      <Hero rayColor="#F5B942">
        <View className="h-36 w-36 items-center justify-center rounded-full bg-white" style={{ boxShadow: '0 6px 0 rgba(0,0,0,0.08)' }}>
          <BambooIcon size={84} />
        </View>
      </Hero>
      <Text accessibilityLabel={`plus ${m.bamboo} Bamboo`} className="mt-6 font-nunito-extrabold text-happy-label" style={{ fontSize: 56, lineHeight: 62, fontVariant: ['tabular-nums'] }}>
        +{n}
      </Text>
      <Text className="font-nunito-extrabold text-[26px] text-happy-label">Quest complete!</Text>
      <Text className="mt-1 text-center font-nunito-semibold text-[17px] text-happy-label-2">{m.title}</Text>
    </Stage>
  );
}

function DailiesMoment({ m, onDone }: { m: Extract<Moment, { kind: 'dailies' }>; onDone: () => void }): React.JSX.Element {
  return (
    <Stage bg={DAILIES_BG} button="Done" onDone={onDone} confetti>
      <Bubble text="Yay! We finished today’s quests together." />
      <Hero><Happi /></Hero>
      <Text className="mt-4 text-center font-nunito-extrabold text-[28px] text-white">All dailies done!</Text>
      <View className="mt-5 flex-row items-center gap-3 rounded-[18px] px-4 py-3" style={{ backgroundColor: SHADE, borderCurve: 'continuous' }}>
        <BambooIcon size={28} />
        <View>
          <Text className="font-nunito-semibold text-[14px]" style={{ color: 'rgba(255,255,255,0.8)' }}>Happi got</Text>
          <Text className="font-nunito-extrabold text-[18px] text-white">+{m.bamboo} Bamboo today</Text>
        </View>
      </View>
    </Stage>
  );
}

export function MomentScreen({ moment, onDone }: { moment: Moment; onDone: () => void }): React.JSX.Element {
  switch (moment.kind) {
    case 'streak': return <StreakMoment m={moment} onDone={onDone} />;
    case 'milestone': return <MilestoneMoment m={moment} onDone={onDone} />;
    case 'claim': return <ClaimMoment m={moment} onDone={onDone} />;
    case 'dailies': return <DailiesMoment m={moment} onDone={onDone} />;
  }
}
