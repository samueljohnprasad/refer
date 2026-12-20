// Quests, laid out like Finch's Quests tab: an illustrated meadow with Happi, a status card riding its edge, then Daily
// Quests on a dashed rail, Weekly Milestones as a peeking carousel and Special Quests with a Hint sheet, each section
// headed by its reset countdown. The Bamboo balance floats top right, where the rewards land.
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { NativeSheet } from '@/src/components/ui/happy-home/NativeSheet';
import { BackIcon } from '@/src/components/ui/happy-home/homeIcons';
import { BambooEntry, useCompanionSnapshot } from '@/src/domains/companion';
import { showMoment, showToast } from '@/src/lib/momentBus';
import type { QuestItem } from '../../../data/questModel';
import { useQuests } from '../../../data/useQuests';
import { DailyQuestCard, MilestoneCard, QuestHint, QuestScene, QuestStatus, questState, SpecialQuestCard } from './QuestCards';

const GROUND = '#8fbf7a'; // QuestScene's near hill, so the card's backdrop runs on from it
const TINT = '#f2f8ef'; // --color-happy-tint

function untilMidnight(now: Date): string {
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  const mins = Math.ceil((end.getTime() - now.getTime()) / 60_000);
  return `${Math.floor(mins / 60)} hrs ${mins % 60} min`;
}

function untilMonday(now: Date): string {
  const days = ((8 - now.getDay()) % 7) || 7;
  return days === 1 ? `${24 - now.getHours()} hrs` : `${days} days`;
}

function SectionHeader({ title, sub, resets }: { title: string; sub?: string; resets?: string }): React.JSX.Element {
  return (
    <View className="mb-2 mt-8 flex-row items-end justify-between px-1">
      <View className="min-w-0 flex-1">
        <Text accessibilityRole="header" className="text-t-lead font-nunito-extrabold text-happy-label">{title}</Text>
        {sub && <Text className="text-t-foot font-nunito-semibold text-happy-label-2">{sub}</Text>}
      </View>
      {resets && (
        <View accessible accessibilityLabel={`Resets in ${resets}`} className="flex-row items-center gap-1 pb-0.5">
          <SymbolView name="arrow.clockwise" size={12} tintColor="#5f6b5b" weight="bold" />
          <Text className="text-t-foot font-nunito-bold text-happy-label-2" style={{ fontVariant: ['tabular-nums'] }}>{resets}</Text>
        </View>
      )}
    </View>
  );
}

function QuestsPending({ failed, onRetry }: { failed: boolean; onRetry: () => void }): React.JSX.Element {
  if (!failed) return <View className="items-center py-10"><ActivityIndicator color="#5f8455" /></View>;
  return (
    <View className="items-center gap-3 py-8">
      <Text className="text-t-sub font-nunito-semibold text-happy-label-2">Couldn’t load your quests.</Text>
      <Pressable accessibilityRole="button" onPress={onRetry} className="min-h-11 justify-center rounded-pill bg-white px-5 active:opacity-70">
        <Text className="text-t-sub font-nunito-bold text-happy-label">Try again</Text>
      </Pressable>
    </View>
  );
}

export function QuestsView({ onBack }: { onBack: () => void }): React.JSX.Element {
  const { top, bottom } = useSafeAreaInsets();
  const { items, isClaimed, claim, status, refetch } = useQuests();
  const { snapshot } = useCompanionSnapshot();
  const [hint, setHint] = useState<QuestItem | null>(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const now = new Date();
  const daily = items.filter((q) => q.section === 'daily');
  const weekly = items.filter((q) => q.section === 'weekly');
  const special = items.filter((q) => q.section === 'special');
  const states = daily.map((q) => questState(q, isClaimed));
  // the server re-checks and pays; its amount drives Finch's burst, then the all-dailies cheer after the last daily
  const onClaim = async (key: string): Promise<void> => {
    const q = items.find((i) => key === i.key || key.startsWith(`${i.key}:`));
    if (!q) return;
    const result = await claim(q.key);
    if (result.outcome === 'offline') { showToast('Reconnect to claim'); return; }
    if (result.outcome === 'paused') { showToast('Rewards are resting for now'); return; }
    if (result.outcome !== 'ok') return;
    showMoment({ kind: 'claim', title: q.title, bamboo: result.amount });
    if (q.section === 'daily' && result.dailiesDone) showMoment({ kind: 'dailies', bamboo: result.dailiesTotal });
  };
  const card = { isClaimed, onClaim };
  return (
    <View className="flex-1 bg-happy-tint">
      <Animated.ScrollView
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 + bottom }}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      >
        <QuestScene height={top + 236} top={top} />
        {/* the status card sits on the meadow's ground, then the list rises over it on a rounded panel (Finch) */}
        <View className="px-4 pb-10" style={{ backgroundColor: GROUND }}>
          <View className="-mt-9">
            <QuestStatus claimed={states.filter((s) => s.got).length} ready={states.filter((s) => s.met && !s.got).length} total={daily.length} />
          </View>
        </View>
        <View className="-mt-6 rounded-t-[28px] bg-happy-tint px-4 pt-0" style={{ borderCurve: 'continuous' }}>
          <SectionHeader title="Daily Quests" resets={untilMidnight(now)} />
          {status === 'success'
            ? daily.map((q, i) => <DailyQuestCard key={q.key} item={q} {...card} first={i === 0} last={i === daily.length - 1} />)
            : <QuestsPending failed={status === 'error'} onRetry={refetch} />}
          {status === 'success' && <SectionHeader title="Weekly Milestones" sub="Earn stars across your self-care areas" resets={untilMonday(now)} />}
        </View>
        {status === 'success' && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3 px-4 pb-3 pt-1">
              {weekly.map((q) => <MilestoneCard key={q.key} item={q} {...card} />)}
            </ScrollView>
            <View className="gap-3 px-4">
              <SectionHeader title="Special Quests" />
              {special.map((q) => <SpecialQuestCard key={q.key} item={q} {...card} onHint={setHint} />)}
              <Text className="font-body mt-1 px-1 text-t-foot text-happy-label-3">
                Finished a quest but forgot to claim it? Happi adds it for you when the day or week ends. Quests never count days in a row.
              </Text>
            </View>
          </>
        )}
      </Animated.ScrollView>

      {/* once the meadow scrolls away, a tinted bar fades in under the back button so cards never slide under bare chrome */}
      <Animated.View
        pointerEvents="none"
        className="absolute left-0 right-0 top-0 items-center justify-end border-b border-happy-sep"
        style={{ height: top + 52, paddingBottom: 12, backgroundColor: TINT, opacity: scrollY.interpolate({ inputRange: [130, 190], outputRange: [0, 1], extrapolate: 'clamp' }) }}
      >
        <Text className="text-t-sub font-nunito-extrabold text-happy-label">Quests</Text>
      </Animated.View>

      <View pointerEvents="box-none" className="absolute left-0 right-0 flex-row items-center justify-between px-3" style={{ top: top + 4 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          className="h-11 w-11 items-center justify-center rounded-full bg-white/90 active:opacity-70"
          style={{ boxShadow: '0 2px 8px rgba(20,36,20,0.12)' }}
        >
          <BackIcon />
        </Pressable>
        {snapshot && <BambooEntry bamboo={snapshot.bamboo} />}
      </View>

      <NativeSheet visible={hint !== null} title={hint?.title ?? ''} onClose={() => setHint(null)}>
        {hint && <QuestHint item={hint} isClaimed={isClaimed} />}
      </NativeSheet>
    </View>
  );
}
