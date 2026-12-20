// home.html `#today`, drawn after BitePal's day cards: a grey caption ("{Name}’s today"), the day's count big, a ring
// round the add button that fills as rows get done, the rows as Finch's raised goal cards, and a footer with the hold hint and Edit.
import React from 'react';
import { Pressable, Text, View, type HostInstance } from 'react-native';
import { SymbolView } from 'expo-symbols';
import * as Haptics from 'expo-haptics';
import Svg, { Circle } from 'react-native-svg';
import { HAPPY_COLORS } from '@/lib/tokens';
import type { EarnKind } from '@/src/domains/companion';
import type { TodayRowVM } from '../../../data/todayTasks';
import { TodayRow } from './TodayRow';

const RING = 56;
const STROKE = 5;

/** BitePal's ring-round-a-button: the track, the done share in sage, and a dark + in the middle */
function AddRing({ share, onPress }: { share: number; onPress: () => void }): React.JSX.Element {
  const r = (RING - STROKE) / 2;
  const c = 2 * Math.PI * r;
  return (
    <Pressable
      onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel="Add a task"
      className="items-center justify-center active:opacity-70"
      style={{ width: RING, height: RING }}
    >
      <Svg width={RING} height={RING} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={RING / 2} cy={RING / 2} r={r} stroke="rgba(127,127,127,0.18)" strokeWidth={STROKE} fill="none" />
        {share > 0 && (
          <Circle
            cx={RING / 2} cy={RING / 2} r={r} stroke={HAPPY_COLORS.ink} strokeWidth={STROKE} fill="none"
            strokeLinecap="round" strokeDasharray={`${c * share} ${c}`}
          />
        )}
      </Svg>
      <View className="h-10 w-10 items-center justify-center rounded-full bg-happy-accent">
        <SymbolView name="plus" size={17} tintColor="#ffffff" weight="bold" />
      </View>
    </Pressable>
  );
}

export interface TodayCardProps {
  name: string;
  rows: TodayRowVM[];
  onRow: (row: TodayRowVM) => void;
  onMore: (id: string) => void;
  onEdit: () => void;
  onAdd: () => void;
  /** a row hands over its badge (or itself) for the reward burst to fly out from */
  onAnchor?: (earn: EarnKind, view: HostInstance | null) => void;
}

export function TodayCard({ name, rows, onRow, onMore, onEdit, onAdd, onAnchor }: TodayCardProps): React.JSX.Element {
  const done = rows.filter((r) => r.done).length;
  const share = rows.length ? done / rows.length : 0;
  return (
    <View className="pt-1">
      <View className="flex-row items-center gap-3">
        <View className="min-w-0 flex-1">
          <Text accessibilityRole="header" numberOfLines={1} className="text-t-foot font-nunito-bold text-happy-label-3">
            {name ? `${name}’s today` : 'Today'}
          </Text>
          <Text className="font-display text-t-num font-bold leading-10 text-happy-label" style={{ fontVariant: ['tabular-nums'] }}>
            {done}
            <Text className="text-t-lead font-nunito-bold text-happy-label-3"> / {rows.length} done</Text>
          </Text>
        </View>
        <AddRing share={share} onPress={onAdd} />
      </View>
      <View className="mt-4 gap-3">
        {rows.map((row) => (
          <TodayRow key={row.id} row={row} onPress={() => onRow(row)} onMore={() => onMore(row.id)} onAnchor={onAnchor} />
        ))}
      </View>
      {rows.length === 0 && <Text className="mt-1 text-t-body font-nunito-medium text-happy-label-2">Nothing planned for today. Add something small.</Text>}
      <View className="mt-2 flex-row items-center justify-between gap-3">
        <Text numberOfLines={1} className="min-w-0 flex-1 text-t-foot font-nunito-semibold text-happy-label-3">{rows.length ? 'Hold a task to skip or pause' : ''}</Text>
        <Pressable onPress={onEdit} hitSlop={8} accessibilityRole="button" accessibilityLabel="Edit today" className="min-h-8 flex-row items-center gap-1 rounded-pill bg-happy-surface-2 px-3 active:opacity-60">
          <SymbolView name="slider.horizontal.3" size={13} tintColor="#8a8a8a" weight="semibold" />
          <Text className="text-t-foot font-nunito-bold text-happy-label-2">Edit</Text>
        </Pressable>
      </View>
    </View>
  );
}
