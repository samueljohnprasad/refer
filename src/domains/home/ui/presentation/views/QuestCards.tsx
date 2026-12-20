// Quests in Finch's finish: an illustrated meadow on top with a status card riding its edge, Daily Quests on a dashed
// rail (done rows turn lime with a scalloped seal and a struck title), Weekly Milestones as a peeking carousel that turns
// lime when a star is ready, and Special Quests with a tactile Hint button. Tiles are glossy squircles with a pressed lip.
import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Line, LinearGradient as SvgGradient, Path, Rect, Stop } from 'react-native-svg';
import { SymbolView } from 'expo-symbols';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Button } from '@/src/components/ui/Button';
import { HappiStatic } from '@/src/components/ui/happy-scene/HappiRig';
import { HOME_COLORS, LIFT_SHADOW } from '@/src/components/ui/happy-home/homeColors';
import { StarIcon } from '@/src/components/ui/happy-home/homeIcons';
import { BambooIcon } from '@/src/domains/companion';
import { claimKeyOf, progressOf, STEPS, targetOf, type QuestItem } from '../../../data/questModel';

export interface QuestCardProps {
  item: QuestItem;
  isClaimed: (key: string) => boolean;
  onClaim: (key: string) => void;
}

const SMOOTH = { borderCurve: 'continuous' } as const;
const CARD = { ...LIFT_SHADOW, ...SMOOTH } as const;
const NUM = { fontVariant: ['tabular-nums'] } as const;
const SAGE = '#6fa35b';
const LIME = '#e8f3d0';
const LIME_INK = '#5f8455';
const RAIL = '#cddbc6';

/** darken a #rrggbb by `amount` (0..1), for the lower stop of a tile gradient */
function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s: number) => Math.round(((n >> s) & 255) * (1 - amount)).toString(16).padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

export function questState(item: QuestItem, isClaimed: (key: string) => boolean) {
  const target = targetOf(item, isClaimed);
  const key = claimKeyOf(item, target);
  const n = progressOf(item);
  return { target, key, n, met: n >= target, got: isClaimed(key) };
}

/** a wavy-edged medal outline: `bumps` quadratic scallops round a circle of radius r in a 48 box */
function scallop(r: number, bumps = 12): string {
  const p = (a: number, rr: number) => `${(24 + rr * Math.cos(a)).toFixed(2)} ${(24 + rr * Math.sin(a)).toFixed(2)}`;
  const step = (2 * Math.PI) / bumps;
  const arcs = Array.from({ length: bumps }, (_, i) => `Q${p(step * (i + 0.5), r * 1.16)} ${p(step * (i + 1), r)}`);
  return `M${p(0, r)}${arcs.join('')}Z`;
}
const SEAL = scallop(18);

/** Finch's done mark: a sage scalloped seal with a fat white tick */
export function Seal({ size = 48 }: { size?: number }): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessible={false}>
      <Path d={SEAL} fill={SAGE} stroke="#5a8f48" strokeWidth={1.5} strokeLinejoin="round" />
      <Path d="M16.5 24.5l5 5 10-11" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** glossy squircle (or coin) with a pressed lower lip and a soft top shine */
export function Tile({ item, size = 52, round = false }: { item: QuestItem; size?: number; round?: boolean }): React.JSX.Element {
  const radius = round ? size / 2 : size * 0.3;
  return (
    <View
      className="items-center justify-center overflow-hidden"
      style={{ width: size, height: size, borderRadius: radius, boxShadow: 'inset 0 -3px 0 rgba(0,0,0,0.14)', ...SMOOTH }}
    >
      <LinearGradient colors={[item.tile, shade(item.tile, 0.14)]} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} />
      <View className="absolute left-1.5 right-1.5 top-1 bg-white/25" style={{ height: '38%', borderRadius: radius * 0.8 }} />
      <SymbolView name={item.symbol} size={size * 0.46} tintColor="#ffffff" weight="semibold" />
    </View>
  );
}

/** Finch's progress pill: grey track, amber fill, the count written inside */
export function Pill({ n, target }: { n: number; target: number }): React.JSX.Element {
  const shown = Math.min(n, target);
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`${shown} of ${target}`} className="mt-2 h-5 justify-center overflow-hidden rounded-pill bg-happy-surface-2">
      <LinearGradient
        colors={[HOME_COLORS.energy, HOME_COLORS.energy2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(shown / target) * 100}%`, borderRadius: 999 }}
      />
      <Text className="text-center text-t-cap font-nunito-extrabold text-happy-label-2" style={NUM}>{shown} / {target}</Text>
    </View>
  );
}

function ClaimButton({ item, onPress }: { item: QuestItem; onPress: () => void }): React.JSX.Element {
  // ponytail: Button pins alignSelf to flex-start, the wrapper lets the row centre it
  return (
    <View>
      <Button
        size="sm"
        height={38}
        width={96}
        fullWidth={false}
        label="Claim"
        leftIcon={<BambooIcon size={14} />}
        accessibilityLabel={`Claim ${item.reward} Bamboo for ${item.title}`}
        onPress={() => { void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); onPress(); }}
      />
    </View>
  );
}

function RewardTag({ amount }: { amount: number }): React.JSX.Element {
  return (
    <View accessible accessibilityLabel={`${amount} Bamboo`} className="h-7 flex-row items-center gap-1 rounded-pill bg-energy-tint pl-1.5 pr-2.5">
      <BambooIcon size={14} />
      <Text className="text-t-foot font-nunito-extrabold text-energy-ink" style={NUM}>+{amount}</Text>
    </View>
  );
}

function RailNode({ done, first, last }: { done: boolean; first: boolean; last: boolean }): React.JSX.Element {
  return (
    <View className="w-6 items-center justify-center self-stretch">
      <Svg width={2} height="100%" style={{ position: 'absolute' }} accessible={false}>
        <Line x1={1} x2={1} y1={first ? '50%' : 0} y2={last ? '50%' : '100%'} stroke={RAIL} strokeWidth={2} strokeDasharray="4 5" strokeLinecap="round" />
      </Svg>
      <View
        className={`h-6 w-6 items-center justify-center rounded-full ${done ? '' : 'border-2 bg-white'}`}
        style={done ? { backgroundColor: SAGE } : { borderColor: RAIL }}
      >
        {done && <SymbolView name="checkmark" size={12} tintColor="#ffffff" weight="heavy" />}
      </View>
    </View>
  );
}

export function DailyQuestCard({ item, isClaimed, onClaim, first, last }: QuestCardProps & { first: boolean; last: boolean }): React.JSX.Element {
  const { target, key, n, met, got } = questState(item, isClaimed);
  return (
    <View className="flex-row gap-3">
      <RailNode done={got} first={first} last={last} />
      <View
        className={`my-1.5 min-h-[84px] min-w-0 flex-1 flex-row items-center gap-3 rounded-[22px] p-3.5 ${got ? '' : 'bg-happy-surface'}`}
        style={got ? { ...SMOOTH, backgroundColor: LIME } : CARD}
      >
        {got ? <Seal size={52} /> : <Tile item={item} />}
        <View className="min-w-0 flex-1">
          <Text
            numberOfLines={2}
            className={`text-t-sub font-nunito-extrabold ${got ? 'line-through' : 'text-happy-label'}`}
            style={got ? { color: LIME_INK } : undefined}
          >
            {item.title}
          </Text>
          {!got && <Pill n={n} target={target} />}
        </View>
        {!got && (met ? <ClaimButton item={item} onPress={() => onClaim(key)} /> : <RewardTag amount={item.reward} />)}
      </View>
    </View>
  );
}

/** three stars at the 2 / 4 / 6 day steps, joined by bars that fill as days come in */
function StarTrack({ item, days, isClaimed }: { item: QuestItem; days: number; isClaimed: (key: string) => boolean }): React.JSX.Element {
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`${days} of 6 days this week`} className="mt-3 flex-row items-center">
      {STEPS.map((s, i) => {
        const prev = i === 0 ? 0 : STEPS[i - 1];
        const f = Math.max(0, Math.min(1, (days - prev) / (s - prev)));
        return (
          <React.Fragment key={s}>
            <View className="h-2 flex-1 overflow-hidden rounded-pill bg-happy-surface-2">
              <View className="h-full rounded-pill bg-energy" style={{ width: `${f * 100}%` }} />
            </View>
            <View className="-mx-0.5"><StarIcon size={22} on={isClaimed(`${item.key}:${s}`)} ready={days >= s} /></View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

export function MilestoneCard({ item, isClaimed, onClaim }: QuestCardProps): React.JSX.Element {
  const { target, key, n, met, got } = questState(item, isClaimed);
  const left = Math.max(0, target - n);
  const ready = met && !got;
  const sub = got ? 'All stars this week' : met ? `${target} days done` : `${left} more day${left === 1 ? '' : 's'} to a star`;
  return (
    <View className={`w-60 rounded-[22px] p-4 ${ready ? '' : 'bg-happy-surface'}`} style={ready ? { ...SMOOTH, backgroundColor: LIME } : CARD}>
      <View className="flex-row items-center gap-3">
        <Tile item={item} size={46} round />
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="text-t-body font-nunito-extrabold text-happy-label">{item.title}</Text>
          <Text numberOfLines={1} className="text-t-foot font-nunito-semibold text-happy-label-3">{sub}</Text>
        </View>
      </View>
      <StarTrack item={item} days={n} isClaimed={isClaimed} />
      {ready && <View className="mt-3"><ClaimButton item={item} onPress={() => onClaim(key)} /></View>}
    </View>
  );
}

export function SpecialQuestCard({ item, isClaimed, onClaim, onHint }: QuestCardProps & { onHint: (item: QuestItem) => void }): React.JSX.Element {
  const { target, key, n, met, got } = questState(item, isClaimed);
  return (
    <View className={`min-h-[84px] flex-row items-center gap-3 rounded-[22px] p-3.5 ${got ? '' : 'bg-happy-surface'}`} style={got ? { ...SMOOTH, backgroundColor: LIME } : CARD}>
      {got ? <Seal size={52} /> : <Tile item={item} />}
      <View className="min-w-0 flex-1">
        <Text numberOfLines={2} className={`text-t-sub font-nunito-extrabold ${got ? 'line-through' : 'text-happy-label'}`} style={got ? { color: LIME_INK } : undefined}>
          {item.title}
        </Text>
        {!got && <Pill n={n} target={target} />}
      </View>
      {!got && met && <ClaimButton item={item} onPress={() => onClaim(key)} />}
      {!got && !met && item.hint && (
        <View>
          <Button size="sm" variant="secondary" height={38} width={68} fullWidth={false} label="Hint" accessibilityLabel={`Hint for ${item.title}`} onPress={() => onHint(item)} />
        </View>
      )}
    </View>
  );
}

/** the Hint sheet's body (Finch): the tile, the progress, the hint, and what it pays in a Rewards box */
export function QuestHint({ item, isClaimed }: { item: QuestItem; isClaimed: (key: string) => boolean }): React.JSX.Element {
  const { target, n } = questState(item, isClaimed);
  return (
    <View className="items-center pt-2">
      <Tile item={item} size={68} />
      <View className="mt-4 w-full px-6"><Pill n={n} target={target} /></View>
      <Text className="mt-4 px-2 text-center text-t-body font-nunito-semibold text-happy-label-2">{item.hint}</Text>
      <View className="mt-5 w-full items-center gap-3 rounded-[20px] bg-happy-surface py-4" style={SMOOTH}>
        <Text className="text-t-sub font-nunito-extrabold text-happy-label">Rewards</Text>
        <View accessible accessibilityLabel={`${item.reward} Bamboo`} className="h-16 w-16 items-center justify-center rounded-[18px] bg-energy-tint" style={{ ...SMOOTH, boxShadow: 'inset 0 -3px 0 rgba(224,149,28,0.25)' }}>
          <BambooIcon size={30} />
          <Text className="absolute bottom-1 right-1.5 text-t-cap font-nunito-extrabold text-energy-ink" style={NUM}>×{item.reward}</Text>
        </View>
      </View>
    </View>
  );
}

/** the illustrated header: warm sky, a sun, clouds, two hills, bamboo on both edges, Happi standing on the near hill */
export function QuestScene({ height, top }: { height: number; top: number }): React.JSX.Element {
  return (
    <View style={{ height }} className="overflow-hidden">
      <Svg width="100%" height="100%" viewBox="0 0 390 260" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute' }} accessible={false}>
        <Defs>
          <SvgGradient id="qs-sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#fbe6b8" />
            <Stop offset="0.6" stopColor="#f6f0d8" />
            <Stop offset="1" stopColor="#e4f1dc" />
          </SvgGradient>
        </Defs>
        <Rect width={390} height={260} fill="url(#qs-sky)" />
        <Circle cx={300} cy={88} r={48} fill="#f9d27a" opacity={0.22} />
        <Circle cx={300} cy={88} r={30} fill="#f9d27a" />
        <Ellipse cx={92} cy={86} rx={30} ry={9} fill="#ffffff" opacity={0.85} />
        <Ellipse cx={112} cy={78} rx={18} ry={10} fill="#ffffff" opacity={0.85} />
        <Ellipse cx={224} cy={58} rx={20} ry={6} fill="#ffffff" opacity={0.7} />
        <Path d="M0 186C70 156 140 166 206 180S330 154 390 170V260H0Z" fill="#c3dfb3" />
        {[[18, 0], [32, 1], [44, 2], [346, 2], [358, 0], [372, 1]].map(([x, k]) => (
          <React.Fragment key={x}>
            <Rect x={x} y={96 + k * 16} width={7} height={170} rx={3.5} fill={k === 1 ? '#7fae69' : '#8fbf7a'} />
            {[130, 166, 202].map((y) => <Rect key={y} x={x - 0.5} y={y + k * 8} width={8} height={2.4} rx={1.2} fill="#5f8455" opacity={0.45} />)}
            <Path d={`M${x + 4} ${112 + k * 16}c10-8 20-8 26-4c-10 4-18 6-26 4Z`} fill="#8fbf7a" />
          </React.Fragment>
        ))}
        <Path d="M0 214C92 192 180 200 256 210S350 198 390 204V260H0Z" fill="#8fbf7a" />
        <Ellipse cx={195} cy={226} rx={44} ry={7} fill="#5f8455" opacity={0.18} />
        {[[150, 150], [244, 140], [262, 176]].map(([x, y]) => (
          <Path key={x} d={`M${x} ${y - 6}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6Z`} fill="#ffffff" opacity={0.9} />
        ))}
      </Svg>
      <Text accessibilityRole="header" className="absolute left-0 right-0 text-center font-display text-t-title font-bold text-happy-label" style={{ top: top + 8 }}>
        Quests
      </Text>
      {/* ponytail: full-body crop borrowed from the Wardrobe's back-slot framing; bottom clears the status card */}
      <View className="absolute self-center" style={{ bottom: 44, width: 130, height: 154 }} pointerEvents="none">
        <Svg viewBox="16 -18 228 270" width="100%" height="100%" accessible={false}>
          <HappiStatic yaw={18} />
        </Svg>
      </View>
    </View>
  );
}

/** the white card riding the scene's edge: a seal once every daily is claimed, else a ring of claimed dailies */
export function QuestStatus({ claimed, ready, total }: { claimed: number; ready: number; total: number }): React.JSX.Element {
  const all = total > 0 && claimed >= total;
  const line = all
    ? 'Yay, you claimed today’s rewards!'
    : ready > 0
      ? `${ready} reward${ready === 1 ? '' : 's'} ready to claim`
      : `${total - claimed} daily quest${total - claimed === 1 ? '' : 's'} to go`;
  const r = 19;
  const c = 2 * Math.PI * r;
  return (
    <View accessible accessibilityLabel={line} className="flex-row items-center gap-3 rounded-[22px] bg-happy-surface p-3.5" style={CARD}>
      {all ? <Seal size={48} /> : (
        <View className="h-12 w-12 items-center justify-center">
          <Svg width={48} height={48} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }} accessible={false}>
            <Circle cx={24} cy={24} r={r} stroke="#ecefe8" strokeWidth={5} fill="none" />
            {claimed > 0 && <Circle cx={24} cy={24} r={r} stroke={SAGE} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={`${(c * claimed) / total} ${c}`} />}
          </Svg>
          <Text className="text-t-foot font-nunito-extrabold text-happy-label" style={NUM}>{claimed}/{total}</Text>
        </View>
      )}
      <Text className="min-w-0 flex-1 text-t-sub font-nunito-extrabold text-happy-label">{line}</Text>
    </View>
  );
}
