// Everything under the Den hero (home.html `.deck`): the Energy card floating over the Den's edge, the Today card and its
// sheets, then whatever Home passes as `below` (the ask button, tone card, reflections, help row). One sheet at a time.
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View, type HostInstance } from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { emitRewardHint } from '@/src/lib/rewardChipBus';
import type { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import type { MoodBand } from '@/src/domains/exercises/domain/mood';
import { useUserProfile } from '@/hooks/data/useUserProfile';
import { useHabits } from '@/hooks/data/useHabits';
import { useHabitCompletions } from '@/hooks/data/useHabitCompletions';
import { PRO_EXERCISE_TYPES } from '@/src/data/exerciseRegistry';
import { useFreemiumGate } from '@/src/hooks/useFreemiumGate';
import { trackRecentExercise } from '@/src/hooks/useRecentExercises';
import { buildExerciseRoute } from '@/src/screens/ExercisesScreen/exerciseScreenUtils';
import type { ExerciseType } from '@/src/types/exerciseFlow';
import { EnergyAdventureCard, type CompanionState, type EarnKind } from '@/src/domains/companion';
import { markDoneToday, useDoneToday } from '@/src/lib/doneTodayBus';
import { rowsFor, type BuiltInKind, type TodayRowVM } from '../../data/todayTasks';
import { useExercisesDoneToday } from '../../data/useExercisesDoneToday';
import { useJournaledToday } from '../../data/useJournaledToday';
import { useToday } from '../../data/useToday';
import { useTodayTasks } from '../../data/useTodayTasks';
import { BurstHost } from '../presentation/components/BurstHost';
import { TodayCard } from '../presentation/components/TodayCard';
import { TodaySheetHost, type DeckSheet } from '../presentation/views/TodaySheetHost';
import { useMoodCheckIn } from './useMoodCheckIn';

export interface CompanionDeckProps {
  snapshot: CompanionState['snapshot'];
  night: boolean;
  onMoodAnswer: (pose: ActingPose, band: MoodBand) => void;
  /** the app's own blocks after the Today card, in order */
  below?: React.ReactNode;
  /** the header's Bamboo chip, where earned Bamboo flies to */
  bambooRef?: React.RefObject<HostInstance | null>;
}

export function CompanionDeck({ snapshot, night, onMoodAnswer, below, bambooRef }: CompanionDeckProps): React.JSX.Element {
  const { data: profile } = useUserProfile();
  const todayTasks = useTodayTasks();
  const { tasks, skipped } = todayTasks;
  const { mood, pick } = useMoodCheckIn(onMoodAnswer);
  const [sheet, setSheet] = useState<DeckSheet | null>(null);
  const close = useCallback(() => setSheet(null), []);
  const anchors = useRef<Record<string, HostInstance | null>>({});
  const rootRef = useRef<HostInstance>(null);
  const boltRef = useRef<HostInstance>(null);
  const anchorTo = useCallback((earn: EarnKind, view: HostInstance | null) => { anchors.current[earn] = view; }, []);

  const day = useToday();
  const today = useMemo(() => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d); }, [day]);
  // done = what the server knows plus what finished on this device moments ago (a queued or not-yet-refetched write still ticks)
  const marked = useDoneToday(day);
  const journaled = useJournaledToday();
  const serverDone = useExercisesDoneToday();
  const doneExercises = useMemo(() => new Set([...serverDone, ...marked]), [serverDone, marked]);
  const builtInDone: Record<BuiltInKind, boolean> = { checkin: !!mood, journal: journaled || marked.has('journal'), calm: marked.has('calm') };
  const { habits } = useHabits();
  const { getHabitsWithStatus, toggleHabitCompletion, refetch } = useHabitCompletions(today);
  const { hasPro, requirePro } = useFreemiumGate();
  const inFlight = useRef(new Set<string>());

  // derived on every render, so a task done or a phase flipped behind an open sheet is already right when it closes
  const rows = rowsFor(tasks, getHabitsWithStatus(habits), {
    skipped,
    countOf: (t) => (t.kind !== 'exercise' && builtInDone[t.kind] ? 1 : 0),
    doneExercises,
    isLocked: (type) => PRO_EXERCISE_TYPES.has(type) && !hasPro,
    phase: snapshot?.phase,
  });

  const openExercise = useCallback(async (type: ExerciseType, locked: boolean) => {
    if (locked && !(await requirePro('exercise'))) return;
    void trackRecentExercise(type);
    router.push(buildExerciseRoute(type) as never);
  }, [requirePro]);

  const toggleHabit = useCallback(async (habitId: string, done: boolean, name: string) => {
    // held until the completions refetch lands: the row only flips then, and a re-tap before it would re-award (or re-remove) XP
    if (inFlight.current.has(habitId)) return;
    inFlight.current.add(habitId);
    try {
      if (!(await toggleHabitCompletion(habitId, done, name))) return;
      await refetch(); // does not reject: a failed refetch resolves with the error on the result
      if (!done) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } finally {
      inFlight.current.delete(habitId);
    }
  }, [toggleHabitCompletion, refetch]);

  const onRow = useCallback((row: TodayRowVM) => {
    const target = row.target;
    if (!target) { setSheet({ kind: 'task', id: row.id }); return; } // skipped: open its actions
    switch (target.type) {
      case 'sheet': setSheet({ kind: target.sheet }); return;
      case 'route': router.push(target.href as never); return;
      case 'exercise': void openExercise(target.exerciseType, target.locked); return;
      case 'habit': void toggleHabit(target.habitId, target.done, target.name); return;
    }
  }, [openExercise, toggleHabit]);

  const onMore = useCallback((row: TodayRowVM) => {
    if (row.target?.type === 'habit') {
      router.push({ pathname: '/tabs/screens/habits-modal/details', params: { habitId: row.target.habitId } } as never);
      return;
    }
    setSheet({ kind: 'task', id: row.id });
  }, []);

  return (
    <View ref={rootRef} collapsable={false} className="pb-12">
      <EnergyAdventureCard snapshot={snapshot} boltRef={boltRef} />
      <View className="mt-6 px-4">
        <TodayCard
          name={profile?.displayName ?? ''}
          rows={rows}
          onRow={onRow}
          onMore={(id) => { const row = rows.find((r) => r.id === id); if (row) onMore(row); }}
          onEdit={() => setSheet({ kind: 'tasks' })}
          onAdd={() => setSheet({ kind: 'add' })}
          onAnchor={anchorTo}
        />
        {below}
      </View>
      <TodaySheetHost
        sheet={sheet}
        setSheet={setSheet}
        state={todayTasks}
        night={night}
        mood={mood}
        onPick={pick}
        onCalmDone={() => { markDoneToday('calm'); emitRewardHint({ sourceId: 'calm', quiet: false }); close(); }}
        hasPro={hasPro}
        onGate={() => requirePro('exercise')}
        onGateHabit={() => requirePro('habits', habits.length)}
      />
      <BurstHost anchors={anchors} rootRef={rootRef} boltRef={boltRef} bambooRef={bambooRef} />
    </View>
  );
}
