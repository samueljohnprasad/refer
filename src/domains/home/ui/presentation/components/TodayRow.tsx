// One `.trow` (home.html todayCard), drawn as a Finch goal card. A task still to do is a white card with a soft bottom
// edge, its icon tile, the title, the reward as plain text, and at the end Finch's key: a light grey rounded square with a
// darker lip and a sage glyph (play for an exercise, an arrow for anything else) that sinks when the card is pressed. A
// finished task goes flat: no key, the title struck through, and a sage tick badge on the icon's corner. The row's actions
// (skip, edit, pause) sit on a long press and a VoiceOver action. Skipped rows dim to 55 percent. `onAnchor` hands the
// reward burst the reward to fly out from, or the row while it has none and is not done: a done row registers no anchor,
// so a repeat pick that earns nothing never bursts (home.html bursts only on the first mood of the day).
import React, { useCallback, useState } from 'react';
import { Pressable, Text, View, useColorScheme, type HostInstance } from 'react-native';
import Animated, { cubicBezier } from 'react-native-reanimated';
import { SymbolView } from 'expo-symbols';
import * as Haptics from 'expo-haptics';
import { HAPPY_COLORS } from '@/lib/tokens';
import { BoltIcon } from '@/src/components/ui/happy-home/homeIcons';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { BambooIcon, type EarnKind } from '@/src/domains/companion';
import type { TodayRowVM } from '../../../data/todayTasks';
import { RowIconView } from './RowIcon';

const CURVE = { borderCurve: 'continuous' } as const;
const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1); // native-cook PressScale: answers the finger at once
const KEY_LIP = 4;
const KEY_SINK = 3; // a press leaves 1 pt of the key's lip

const label = (r: TodayRowVM): string =>
  `${r.title}${r.done && r.sub !== 'Done' ? ', done' : ''}${r.sub ? `, ${r.sub}` : ''}${r.pay ? `, ${r.pay.amount} ${r.pay.kind === 'e' ? 'energy' : 'Bamboo'}` : ''}`;

/** Finch's "5⚡": the reward as plain text beside its icon, no pill */
function Reward({ pay, anchor }: { pay: NonNullable<TodayRowVM['pay']>; anchor?: (view: HostInstance | null) => void }): React.JSX.Element {
  const energy = pay.kind === 'e';
  return (
    <View ref={anchor} collapsable={false} className="flex-row items-center gap-0.75">
      <Text className={`text-t-sub font-nunito-extrabold ${energy ? 'text-energy-ink' : 'text-happy-accent dark:text-happy-label'}`} style={{ fontVariant: ['tabular-nums'] }}>+{pay.amount}</Text>
      {energy ? <BoltIcon size={14} /> : <BambooIcon size={14} />}
    </View>
  );
}

/** Finch's key: a light grey rounded square on a darker lip, glyph always showing; it rides the card's press */
function Key({ row, down, dark }: { row: TodayRowVM; down: boolean; dark: boolean }): React.JSX.Element {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      className="h-10.5 w-11.5 items-center justify-center rounded-[14px] border border-happy-sep bg-happy-surface-2"
      style={{
        ...CURVE,
        boxShadow: `inset 0 -${down ? KEY_LIP - KEY_SINK : KEY_LIP}px 0 ${dark ? '#0b160b' : HAPPY_COLORS.sep}`,
        paddingBottom: down ? 1 : KEY_LIP - 1,
        transform: [{ translateY: down ? KEY_SINK : 0 }],
      }}
    >
      <SymbolView name={row.target?.type === 'exercise' ? 'play.fill' : 'arrow.right'} size={17} tintColor="#5f7f58" weight="heavy" />
    </View>
  );
}

/** done is a status, not an action: a sage tick on the icon's corner, ringed in the card's white */
function DoneBadge(): React.JSX.Element {
  return (
    <View className="absolute -bottom-1 -right-1 h-5 w-5 items-center justify-center rounded-full border-2 border-happy-surface bg-happy-ink">
      <SymbolView name="checkmark" size={9} tintColor="#ffffff" weight="black" />
    </View>
  );
}

export interface TodayRowProps { row: TodayRowVM; onPress: () => void; onMore: () => void; onAnchor?: (earn: EarnKind, view: HostInstance | null) => void }

export function TodayRow({ row, onPress, onMore, onAnchor }: TodayRowProps): React.JSX.Element {
  // stable while the row and `onAnchor` are, so React only re-runs it on attach and detach (null clears the slot)
  const { earn } = row;
  const anchor = useCallback((view: HostInstance | null): void => { if (earn) onAnchor?.(earn, view); }, [onAnchor, earn]);
  const reduced = useReducedMotion();
  const dark = useColorScheme() === 'dark';
  const [down, setDown] = useState(false);
  const finished = row.done && !row.skipped;
  const more = (): void => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onMore(); };
  return (
    <Pressable
      ref={row.pay || row.done ? undefined : anchor}
      collapsable={false}
      onPress={onPress}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      onLongPress={more}
      delayLongPress={350}
      accessibilityRole={row.target?.type === 'route' || row.target?.type === 'exercise' ? 'link' : 'button'}
      accessibilityLabel={label(row)}
      accessibilityHint="Hold for more"
      accessibilityActions={[{ name: 'more', label: 'More' }]}
      onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === 'more') onMore(); }}
      style={row.skipped ? { opacity: 0.55 } : undefined}
    >
      <Animated.View
        className="min-h-18 flex-row items-center gap-3 rounded-[20px] border-2 border-happy-sep bg-happy-surface py-2.5 pl-2.5 pr-2.5"
        style={[CURVE, {
          boxShadow: finished ? undefined : `0 2px 0 ${dark ? '#0b160b' : HAPPY_COLORS.sep}`,
          transform: [{ scale: down && !reduced ? 0.985 : 1 }],
          opacity: down && reduced ? 0.72 : 1,
          transitionProperty: reduced ? 'opacity' : 'transform',
          transitionDuration: down ? 60 : 180,
          transitionTimingFunction: EASE_OUT,
        }]}
      >
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-happy-surface-2" style={CURVE}>
          <RowIconView icon={row.icon} size={28} />
          {finished ? <DoneBadge /> : null}
        </View>
        <View className="min-w-0 flex-1">
          <Text
            numberOfLines={1}
            className={`text-t-body font-nunito-bold ${row.done ? 'text-happy-label-3' : 'text-happy-label'}`}
            style={finished ? { textDecorationLine: 'line-through' } : undefined}
          >
            {row.title}
          </Text>
          {row.sub ? (
            <Text numberOfLines={1} className={`text-t-foot ${finished ? 'font-nunito-bold text-happy-accent dark:text-happy-label' : 'font-nunito-semibold text-happy-label-3'}`}>{row.sub}</Text>
          ) : null}
        </View>
        {row.pay ? <Reward pay={row.pay} anchor={anchor} /> : null}
        {finished ? null : <Key row={row} down={down && !reduced} dark={dark} />}
      </Animated.View>
    </Pressable>
  );
}
