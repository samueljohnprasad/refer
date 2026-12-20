// The Bamboo ledger (FR-23): every event with its amount and date, newest first, and a one-paragraph explainer. Drawn like
// BitePal's day log: a balance card, then one soft group per day with a round icon for each event and its amount as a pill.
// The explainer and balance show even when history cannot load.
import React from 'react';
import { Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { NativeSheet } from '@/src/components/ui/happy-home/NativeSheet';
import { BoltIcon, GiftIcon } from '@/src/components/ui/happy-home/homeIcons';
import { useCompanionLedger, type Ledger } from '../data/useCompanionLedger';
import type { LedgerRow } from '../data/source';
import { BambooIcon } from './BambooChip';

const CURVE = { borderCurve: 'continuous' } as const;
const day = (iso: string): string => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const signed = (n: number): string => `${n > 0 ? '+' : '−'}${Math.abs(n)}`;

function dayLabel(iso: string): string {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const d = new Date(iso).toDateString();
  return d === now.toDateString() ? 'Today' : d === yesterday.toDateString() ? 'Yesterday' : day(iso);
}

// rows arrive newest first, so a day's rows are always adjacent
function byDay(rows: LedgerRow[]): { label: string; rows: LedgerRow[] }[] {
  return rows.reduce<{ label: string; rows: LedgerRow[] }[]>((groups, row) => {
    const label = dayLabel(row.at);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.rows.push(row);
    else groups.push({ label, rows: [row] });
    return groups;
  }, []);
}

function EventIcon({ row }: { row: LedgerRow }): React.JSX.Element {
  if (row.amount < 0) return <SymbolView name="bag.fill" size={18} tintColor="#8a8a8a" />;
  if (/gift/i.test(row.event)) return <GiftIcon size={22} />;
  if (/energy/i.test(row.event)) return <BoltIcon size={22} />;
  if (/adventure/i.test(row.event)) return <BambooIcon size={20} />;
  return <SymbolView name="leaf.fill" size={18} tintColor="#6fa35b" />;
}

function Row({ row, first }: { row: LedgerRow; first: boolean }): React.JSX.Element {
  const earned = row.amount > 0;
  return (
    <>
      {first ? null : <View className="ml-[62px] mr-3 h-px bg-happy-sep" />}
      <View className="min-h-[60px] flex-row items-center gap-3 px-3 py-2" accessible accessibilityLabel={`${row.event}, ${signed(row.amount)}, ${dayLabel(row.at)}`}>
        <View className="h-10 w-10 items-center justify-center rounded-full bg-happy-surface-2">
          <EventIcon row={row} />
        </View>
        <Text numberOfLines={2} className="min-w-0 flex-1 text-t-sub font-nunito-bold text-happy-label">{row.event}</Text>
        <View className={`rounded-pill px-2.5 py-1 ${earned ? 'bg-happy-tint' : 'bg-happy-surface-2'}`}>
          <Text className={`text-t-sub font-nunito-extrabold ${earned ? 'text-happy-accent dark:text-happy-label' : 'text-happy-label-2'}`} style={{ fontVariant: ['tabular-nums'] }}>
            {signed(row.amount)}
          </Text>
        </View>
      </View>
    </>
  );
}

const Note = ({ children }: { children: string }): React.JSX.Element => (
  <Text className="font-body mt-5 text-t-foot text-happy-label-3">{children}</Text>
);

const FAILED_LINE = "History shows when you're back online.";

const Empty = (): React.JSX.Element => (
  <View className="mt-5 items-center gap-1 rounded-[20px] bg-happy-surface px-6 py-8" style={CURVE}>
    <BambooIcon size={28} />
    <Text className="mt-1 text-t-lead font-nunito-bold text-happy-label">Nothing yet</Text>
    <Text className="text-center text-t-foot font-nunito-semibold text-happy-label-3">Practice earns Bamboo when Happi comes back from an Adventure.</Text>
  </View>
);

// nothing is drawn while history loads, so an empty state never claims there is none
function History({ rows, state }: Ledger): React.JSX.Element | null {
  if (state === 'loading') return null;
  if (state === 'failed') return <Note>{FAILED_LINE}</Note>;
  if (!rows.length) return <Empty />;
  return (
    <>
      {byDay(rows).map(({ label, rows: group }) => (
        <View key={label}>
          <Text className="mb-2 mt-5 px-1 text-t-foot font-nunito-bold text-happy-label-3">{label}</Text>
          <View className="overflow-hidden rounded-[20px] bg-happy-surface" style={CURVE}>
            {group.map((row, i) => <Row key={row.key} row={row} first={i === 0} />)}
          </View>
        </View>
      ))}
    </>
  );
}

export interface LedgerSheetProps {
  visible: boolean;
  bamboo: number;
  onClose: () => void;
}

export function LedgerSheet({ visible, bamboo, onClose }: LedgerSheetProps): React.JSX.Element {
  const ledger = useCompanionLedger(visible);
  return (
    <NativeSheet visible={visible} title="Your Bamboo" onClose={onClose}>
      <View accessible accessibilityLabel={`Balance, ${bamboo} Bamboo`} className="mt-4 flex-row items-center rounded-[24px] bg-happy-surface p-4" style={CURVE}>
        <View className="min-w-0 flex-1">
          <Text className="text-t-foot font-nunito-bold text-happy-label-3">Balance</Text>
          <Text className="font-display text-t-num font-bold leading-10 text-happy-accent dark:text-happy-label" style={{ fontVariant: ['tabular-nums'] }}>{bamboo}</Text>
        </View>
        <View className="h-14 w-14 items-center justify-center rounded-full bg-happy-tint">
          <BambooIcon size={30} />
        </View>
      </View>
      <History {...ledger} />
      <Text className="font-body mt-6 px-1 text-t-foot text-happy-label-3">
        Practice fills Happi’s Energy. When Happi comes back from an Adventure, practice earns Bamboo. It never runs out or goes away.
      </Text>
    </NativeSheet>
  );
}
