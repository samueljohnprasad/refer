# Today List: Real Exercises and Habits Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Today list's fixture kinds and fake habits with the app's 14 real exercises (ticked from `exercise_entries`) and the user's real habits (from `useHabits` / `useHabitCompletions`).

**Architecture:** The local AsyncStorage Today list keeps only user-chosen tasks (four built-in kinds plus `exercise` tasks carrying an `exerciseType`). Done state is derived each render from two React Query sources: a new today-scoped exercise-entries query and the existing habit completion query. Habits are never stored in the list; `rowsFor` (pure) merges tasks and today's habits into one row list with a discriminated `target` the container acts on.

**Tech Stack:** Expo SDK 58 (iOS only), React Native, Expo Router, TanStack Query, Supabase, Uniwind classes, `expo-symbols`, `expo-haptics`.

**Spec:** `docs/superpowers/specs/2026-12-12-today-real-content-design.md`

## Global Constraints

- iOS only. No Android/web branches.
- No test files of any kind (project owner rule). Each task verifies with `npx tsc --noEmit -p .` (baseline **315** errors, none allowed in touched files) and the manual checks listed.
- No git commits unless the user asks. "Checkpoint" steps below mean: run the typecheck and stop if it regresses.
- Copy: "Add to today", "Your practice", "New habit", "Manage habits" — exact strings.
- Rewards unchanged: only `checkin`, Thought Catcher (`EarnKind 'catch'`) and `calm` carry a pay badge (`RUNG`).
- Typecheck command (run from repo root):
  `npx tsc --noEmit -p . > $TMPDIR/tsc.txt 2>&1; /usr/bin/grep -c "error TS" $TMPDIR/tsc.txt; /usr/bin/grep -E "domains/home|domains/companion/index" $TMPDIR/tsc.txt`
  Expected: `315` and no matching lines.

## Review Focus

1. Stored list from the old build containing `catch`, `practice`, `habit` tasks — must load: `catch` becomes Thought Catcher, the other two vanish, nothing throws. (Task 2, manual check.)
2. App open across midnight — exercise ticks and skips must reset to the new day without a relaunch. (Task 2 `useToday`, Task 3 key.)
3. Double tap on a habit row while the toggle is in flight — must not complete-then-uncomplete. (Task 5 in-flight guard.)
4. Free user taps a Pro exercise (in the add sheet or an existing Today row) — paywall, never the flow; after purchase the flow opens. (Tasks 5, 6.)
5. Signed-out / no session — no habit rows, no Habits section, exercises still listed, nothing crashes. (Tasks 5, 6.)

---

## File Structure

| File | Responsibility |
|---|---|
| `src/domains/companion/index.ts` | re-export `EarnKind` (one line) |
| `src/domains/home/data/todayTasks.ts` | pure model: kinds, seed, migration, drafts, `earnKindOf`, `rowsFor` |
| `src/domains/home/data/useToday.ts` (new) | local day string that changes at midnight and on foreground |
| `src/domains/home/data/useTodayTasks.ts` | storage; runs migration on load; day from `useToday` |
| `src/domains/home/data/useExercisesDoneToday.ts` (new) | today's completed exercise types |
| `src/domains/home/ui/presentation/components/RowIcon.tsx` (new) | draws a row icon: built-in art, exercise, or habit |
| `src/domains/home/ui/presentation/components/TodayArt.tsx` | keep built-in art only (drop emoji map) |
| `src/domains/home/ui/presentation/components/TodayRow.tsx` | render `RowIcon`, anchor by `earn` |
| `src/domains/home/ui/presentation/components/TodayCard.tsx` | `onAnchor` type change |
| `src/domains/home/ui/containers/CompanionDeck.tsx` | compose queries, act on `target` |
| `src/domains/home/ui/presentation/views/TodaySheetHost.tsx` | pass gate + chosen exercises to templates |
| `src/domains/home/ui/presentation/views/TaskTemplates.tsx` | real catalog + New habit |
| `src/domains/home/ui/presentation/views/TaskEditor.tsx` | drop Icon / Counts-when fields |
| `src/domains/home/ui/presentation/views/TaskList.tsx` | `RowIcon`, Manage habits link |

---

### Task 1: Pure model (`todayTasks.ts`)

**Files:**
- Modify: `src/domains/companion/index.ts:22`
- Modify: `src/domains/home/data/todayTasks.ts` (whole file)

**Interfaces:**
- Produces:
  - `type TaskKind = 'checkin' | 'journal' | 'calm' | 'lesson' | 'exercise'`
  - `type BuiltInKind = Exclude<TaskKind, 'exercise'>`
  - `interface TodayTask { id; kind; title; exerciseType?: ExerciseType; times; repeat; remind?; paused? }`
  - `KIND: Record<BuiltInKind, { title; art: 'sun' | 'leaf' | 'book' | 'map'; area; route?: string }>`
  - `SEED: TodayTask[]`, `REPEAT`, `isDue`, `subLine`
  - `migrateTask(raw: unknown): unknown | null`
  - `newDraft(kind: BuiltInKind): TodayTask`, `newExerciseDraft(type: ExerciseType): TodayTask`
  - `earnKindOf(task: TodayTask): EarnKind | undefined`
  - `type RowIcon = { kind: 'art'; art: string } | { kind: 'exercise'; type: ExerciseType } | { kind: 'habit'; icon: string }`
  - `type RowTarget = { type: 'sheet'; sheet: 'checkin' | 'calm' } | { type: 'route'; href: string } | { type: 'exercise'; exerciseType: ExerciseType; locked: boolean } | { type: 'habit'; habitId: string; name: string; done: boolean }`
  - `interface TodayRowVM { id; title; icon: RowIcon; done; skipped; sub?; pay?; earn?: EarnKind; target?: RowTarget; isHabit: boolean }`
  - `interface RowContext { skipped; countOf(task): number; doneExercises: ReadonlySet<string>; isLocked(type: ExerciseType): boolean; phase }`
  - `rowsFor(tasks, habits: readonly HabitWithStatus[], ctx): TodayRowVM[]`

- [ ] **Step 1: Export `EarnKind` from the companion barrel**

In `src/domains/companion/index.ts` change line 22:

```ts
export { RUNG, type EarnKind, type Phase } from './data/adventureJobs';
```

- [ ] **Step 2: Replace `todayTasks.ts` with the new model**

```ts
// home.html's Today list model (AD-C18): a list the user edits. Built-in kinds (check in, journal, calm, lesson) and real
// exercises live in the list; the user's real habits are merged in at render time and never stored here. Done state comes
// from real records (exercise_entries, habit_completions) through RowContext, so this file stays pure: no hooks, no I/O.
import { RUNG, type EarnKind, type Phase } from '@/src/domains/companion';
import { getExerciseConfig, hasExerciseConfig } from '@/src/data/exerciseRegistry';
import type { ExerciseType } from '@/src/types/exerciseFlow';
import type { HabitWithStatus } from '@/src/types/habits';

export type TaskKind = 'checkin' | 'journal' | 'calm' | 'lesson' | 'exercise';
export type BuiltInKind = Exclude<TaskKind, 'exercise'>;
export type Repeat = 'daily' | 'weekdays' | 'weekends';

export interface TodayTask {
  id: string;
  kind: TaskKind;
  title: string;
  /** set exactly when kind === 'exercise' */
  exerciseType?: ExerciseType;
  times: number;
  repeat: Repeat;
  remind?: string;
  paused?: boolean;
}

/** `art` is a key of TodayArt's icons; `route` makes the row a link */
export const KIND: Record<BuiltInKind, { title: string; art: string; area: string; route?: string }> = {
  checkin: { title: 'Check in', art: 'sun', area: 'Feel' },
  journal: { title: 'Write in your journal', art: 'book', area: 'Reflect', route: '/tabs/journal' },
  calm: { title: 'One calm minute', art: 'leaf', area: 'Calm' },
  lesson: { title: 'Next lesson', art: 'map', area: 'Grow', route: '/tabs/journeys' },
};
export const BUILT_IN = Object.keys(KIND) as BuiltInKind[];

export const REPEAT: Record<Repeat, string> = { daily: 'Every day', weekdays: 'Weekdays', weekends: 'Weekends' };

const exerciseTitle = (type: ExerciseType): string => getExerciseConfig(type)?.title ?? 'Exercise';

/** a fresh exercise task, titled from the registry */
export const newExerciseDraft = (exerciseType: ExerciseType): TodayTask => ({
  id: `t${Date.now()}`, kind: 'exercise', exerciseType, title: exerciseTitle(exerciseType), times: 1, repeat: 'daily',
});

/** a fresh built-in task */
export const newDraft = (kind: BuiltInKind): TodayTask => ({
  id: `t${Date.now()}`, kind, title: KIND[kind].title, times: 1, repeat: 'daily',
});

/** hatch seeds four; the user changes them */
export const SEED: TodayTask[] = [
  { id: 't1', kind: 'checkin', title: KIND.checkin.title, times: 1, repeat: 'daily' },
  { id: 't2', kind: 'exercise', exerciseType: 'thought_catcher', title: exerciseTitle('thought_catcher'), times: 1, repeat: 'daily' },
  { id: 't3', kind: 'calm', title: KIND.calm.title, times: 1, repeat: 'daily' },
  { id: 't4', kind: 'journal', title: KIND.journal.title, times: 1, repeat: 'daily' },
];

/**
 * Brings a task saved by an earlier build onto today's model before validation: `catch` was Thought Catcher; `practice`
 * and `habit` had no real target and are dropped; an exercise this build does not know is dropped. Idempotent, so the
 * migrated list simply overwrites the old one on the next save.
 */
export function migrateTask(raw: unknown): unknown | null {
  const t = raw as { kind?: unknown; exerciseType?: unknown } | null;
  if (!t || typeof t !== 'object') return null;
  if (t.kind === 'catch') return { ...t, kind: 'exercise', exerciseType: 'thought_catcher', title: exerciseTitle('thought_catcher') };
  if (t.kind === 'practice' || t.kind === 'habit') return null;
  if (t.kind === 'exercise' && !(typeof t.exerciseType === 'string' && hasExerciseConfig(t.exerciseType))) return null;
  return t;
}

export const isDue = (t: TodayTask, d: Date = new Date()): boolean =>
  !t.paused && (t.repeat === 'daily' || (t.repeat === 'weekdays') === (d.getDay() % 6 !== 0));

export const subLine = (t: TodayTask): string =>
  [REPEAT[t.repeat], t.times > 1 ? `${t.times} times a day` : '', t.remind ? `Reminder ${t.remind}` : '', t.paused ? 'Paused' : ''].filter(Boolean).join(' · ');

/** which Companion reward rung a task earns on, if any: the single task-to-reward mapping */
export function earnKindOf(t: TodayTask): EarnKind | undefined {
  if (t.kind === 'checkin' || t.kind === 'calm') return t.kind;
  if (t.kind === 'exercise' && t.exerciseType === 'thought_catcher') return 'catch';
  return undefined;
}

export type RowIcon =
  | { kind: 'art'; art: string }
  | { kind: 'exercise'; type: ExerciseType }
  | { kind: 'habit'; icon: string };

export type RowTarget =
  | { type: 'sheet'; sheet: 'checkin' | 'calm' }
  | { type: 'route'; href: string }
  | { type: 'exercise'; exerciseType: ExerciseType; locked: boolean }
  | { type: 'habit'; habitId: string; name: string; done: boolean };

export interface TodayRowVM {
  id: string;
  title: string;
  icon: RowIcon;
  done: boolean;
  skipped: boolean;
  /** "2 of 3 today", "3-5 min", or "Skipped today" */
  sub?: string;
  /** the badge: Energy before the trip ('e'), Bamboo after ('b'); absent when nothing is paid */
  pay?: { kind: 'e' | 'b'; amount: number };
  /** the reward rung this row earns on; the burst anchor key */
  earn?: EarnKind;
  /** what a tap does; absent while skipped (a tap opens the row's actions instead) */
  target?: RowTarget;
  isHabit: boolean;
}

export interface RowContext {
  skipped: readonly string[];
  /** completions today for a built-in task (check-in mood, calm finished) */
  countOf: (task: TodayTask) => number;
  /** exercise types with a completed entry dated today */
  doneExercises: ReadonlySet<string>;
  isLocked: (type: ExerciseType) => boolean;
  /** undefined until the first sync: nothing is known to pay, so no badge shows */
  phase: Phase | undefined;
}

function targetOf(t: TodayTask, ctx: RowContext): RowTarget | undefined {
  if (t.kind === 'exercise' && t.exerciseType) return { type: 'exercise', exerciseType: t.exerciseType, locked: ctx.isLocked(t.exerciseType) };
  if (t.kind === 'checkin' || t.kind === 'calm') return { type: 'sheet', sheet: t.kind };
  if (t.kind === 'exercise') return undefined;
  const href = KIND[t.kind].route;
  return href ? { type: 'route', href } : undefined;
}

function taskRow(t: TodayTask, ctx: RowContext, pay: 'e' | 'b' | null): TodayRowVM {
  const skip = ctx.skipped.includes(t.id);
  const n = t.kind === 'exercise' ? Number(!!t.exerciseType && ctx.doneExercises.has(t.exerciseType)) : ctx.countOf(t);
  const done = n >= t.times;
  const earn = earnKindOf(t);
  const paid = pay && earn && !skip && !(t.kind === 'checkin' && done) ? pay : null; // the first check-in of a day pays once
  const exercise = t.kind === 'exercise' && t.exerciseType ? getExerciseConfig(t.exerciseType) : undefined;
  return {
    id: t.id,
    title: exercise?.title ?? t.title,
    icon: exercise ? { kind: 'exercise', type: exercise.type } : { kind: 'art', art: t.kind === 'exercise' ? 'leaf' : KIND[t.kind].art },
    done,
    skipped: skip,
    sub: skip ? 'Skipped today' : t.times > 1 ? `${Math.min(n, t.times)} of ${t.times} today` : exercise?.duration,
    pay: paid && earn ? { kind: paid, amount: paid === 'e' ? RUNG[earn].e : RUNG[earn].b } : undefined,
    earn,
    target: skip ? undefined : targetOf(t, ctx),
    isHabit: false,
  };
}

const habitRow = (h: HabitWithStatus): TodayRowVM => ({
  id: `habit:${h.id}`,
  title: h.name,
  icon: { kind: 'habit', icon: h.icon },
  done: h.isCompleted,
  skipped: false,
  target: { type: 'habit', habitId: h.id, name: h.name, done: h.isCompleted },
  isHabit: true,
});

/** due tasks (skipped ones last), then today's habits in their own order */
export function rowsFor(tasks: readonly TodayTask[], habits: readonly HabitWithStatus[], ctx: RowContext): TodayRowVM[] {
  const pay = ctx.phase === 'charging' ? 'e' : ctx.phase === 'returned' ? 'b' : null; // nothing is paid in between
  const taskRows = tasks
    .filter((t) => isDue(t))
    .sort((a, b) => Number(ctx.skipped.includes(a.id)) - Number(ctx.skipped.includes(b.id)))
    .map((t) => taskRow(t, ctx, pay));
  const habitRows = [...habits].sort((a, b) => a.sortOrder - b.sortOrder).map(habitRow);
  return [...taskRows, ...habitRows];
}
```

- [ ] **Step 3: Checkpoint**

Run the typecheck from Global Constraints. Expected: errors only in files later tasks rewrite (`CompanionDeck.tsx`, `TodayRow.tsx`, `TodayCard.tsx`, `TaskTemplates.tsx`, `TaskEditor.tsx`, `TaskList.tsx`, `useTodayTasks.ts`); `todayTasks.ts` and `companion/index.ts` must have none.

---

### Task 2: Day clock and storage migration

**Files:**
- Create: `src/domains/home/data/useToday.ts`
- Modify: `src/domains/home/data/useTodayTasks.ts:1-40` (imports, `dayKey`, `isTask`, `parseTasks`) and the `useTodayTasks` body

**Interfaces:**
- Consumes: `migrateTask`, `KIND`, `SEED`, `TodayTask` from Task 1.
- Produces: `useToday(): string` (local `YYYY-MM-DD`); `localYmd(d?: Date): string`; `useTodayTasks()` unchanged signature.

- [ ] **Step 1: Create `useToday.ts`**

```ts
// The local calendar day as YYYY-MM-DD, re-rendering at local midnight and when the app returns to the foreground, so a
// Home left open overnight starts the new day (ticks re-query, skips reset) without a relaunch.
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export const localYmd = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const msToMidnight = (): number => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime() + 1000;
};

export function useToday(): string {
  const [day, setDay] = useState(localYmd);
  useEffect(() => {
    const timer = setTimeout(() => setDay(localYmd()), msToMidnight());
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') setDay(localYmd()); });
    return () => { clearTimeout(timer); sub.remove(); };
  }, [day]);
  return day;
}
```

- [ ] **Step 2: Migrate on load in `useTodayTasks.ts`**

Replace the import line and `dayKey` / `isTask` / `parseTasks`:

```ts
import { KIND, SEED, migrateTask, type TodayTask } from './todayTasks';
import { useToday } from './useToday';
import { hasExerciseConfig } from '@/src/data/exerciseRegistry';
```

```ts
const KINDS = new Set<string>([...Object.keys(KIND), 'exercise']);

// an element that cannot be drawn or edited (no id or title, a kind this build does not know, an exercise this build does
// not ship, a reminder that is not HH:MM) is dropped, not thrown on
const isTask = (t: unknown): t is TodayTask => {
  const x = t as Partial<TodayTask> | null;
  return typeof x?.id === 'string' && typeof x.title === 'string' && typeof x.kind === 'string' && KINDS.has(x.kind)
    && (x.kind !== 'exercise' || (typeof x.exerciseType === 'string' && hasExerciseConfig(x.exerciseType)))
    && (x.remind === undefined || (typeof x.remind === 'string' && HH_MM.test(x.remind)));
};
const parseTasks = (saved: unknown): TodayTask[] | null =>
  (Array.isArray(saved) ? saved.map(migrateTask).filter(isTask) : null);
```

Delete the old `dayKey` function.

- [ ] **Step 3: Use the shared day in `useTodayTasks`**

In `useTodayTasks()`, add `const day = useToday();` as the first line, replace `skips.day === dayKey()` with `skips.day === day`, and in `toggleSkip` replace `const day = dayKey();` by using the outer `day` (add `day` to that `useCallback`'s deps):

```ts
export function useTodayTasks(): TodayTasksState {
  const day = useToday();
  const [tasks, editTasks] = usePersisted(TASKS_KEY, SEED, parseTasks);
  const [skips, editSkips] = usePersisted(SKIPS_KEY, NO_SKIPS, parseSkips);
  const skipped = skips.day === day ? skips.ids : NONE;
  // ... upsert / remove / move / togglePause unchanged ...
  const toggleSkip = useCallback((id: string) => editSkips((s) => {
    const ids = s.day === day ? s.ids : NONE;
    return { day, ids: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] };
  }), [editSkips, day]);
  return { tasks, skipped, upsert, remove, move, togglePause, toggleSkip };
}
```

The skip day format changes from `2026-12-12` style `Y-M-D` without padding to padded; an old stored skip simply reads as another day, which only un-skips today's rows once. Acceptable and intentional.

- [ ] **Step 4: Checkpoint** — typecheck; `useTodayTasks.ts` and `useToday.ts` clean.

---

### Task 3: Exercises done today

**Files:**
- Create: `src/domains/home/data/useExercisesDoneToday.ts`

**Interfaces:**
- Consumes: `useToday`, `localYmd` (Task 2); `countsAsPractice`, `localDay` from `@/src/domains/exercises/domain/practice`.
- Produces: `useExercisesDoneToday(): ReadonlySet<string>`; query key prefix `['exercise_entry_status', 'today', userId, day]`.

- [ ] **Step 1: Create the hook**

```ts
// Exercise types with a completed entry dated today. Keyed under 'exercise_entry_status', which useExerciseMutation already
// invalidates after every save (exercise flows and Thought Catcher), so a finished exercise ticks its Today row on return.
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/src/context/AuthContext';
import { supabase } from '@/src/network/auth/supabase';
import { countsAsPractice, localDay } from '@/src/domains/exercises/domain/practice';
import { localYmd, useToday } from './useToday';

const NONE: ReadonlySet<string> = new Set();

interface EntryRow { exercise_type: string; status: string; selected_date: string | null }

export function useExercisesDoneToday(): ReadonlySet<string> {
  const { user } = useAuth();
  const userId = user?.id;
  const day = useToday();
  const { data } = useQuery({
    queryKey: ['exercise_entry_status', 'today', userId, day],
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async (): Promise<ReadonlySet<string>> => {
      // selected_date is a plain day or a UTC timestamp; fetch from yesterday so a timestamp that is "today" locally but
      // "yesterday" in UTC is not missed, then keep only rows whose local day is today
      const [y, m, d] = day.split('-').map(Number);
      const since = localYmd(new Date(y, m - 1, d - 1));
      const { data: rows, error } = await supabase
        .from('exercise_entries' as never)
        .select('exercise_type, status, selected_date')
        .eq('user_id', userId!)
        .gte('selected_date', since);
      if (error) throw error;
      return new Set(
        ((rows ?? []) as EntryRow[])
          .filter((r) => countsAsPractice(r) && !!r.selected_date && localDay(r.selected_date) === day)
          .map((r) => r.exercise_type),
      );
    },
  });
  return data ?? NONE;
}
```

- [ ] **Step 2: Checkpoint** — typecheck; file clean. If Supabase typing rejects `'exercise_entries' as never`, use `'exercise_entries' as any` exactly as `src/hooks/insights/useExerciseStats.ts:72` does.

---

### Task 4: Row icons

**Files:**
- Modify: `src/domains/home/ui/presentation/components/TodayArt.tsx`
- Create: `src/domains/home/ui/presentation/components/RowIcon.tsx`
- Modify: `src/domains/home/ui/presentation/components/TodayRow.tsx`
- Modify: `src/domains/home/ui/presentation/components/TodayCard.tsx:42-50` (`onAnchor` type)

**Interfaces:**
- Consumes: `RowIcon`, `TodayRowVM`, `EarnKind` (Task 1).
- Produces: `<RowIconView icon={RowIcon} size?: number />`; `TodayRowProps.onAnchor?: (earn: EarnKind, view: HostInstance | null) => void`; same prop on `TodayCardProps`.

- [ ] **Step 1: `TodayArt.tsx` — built-in art only**

Replace the `SYMBOL` emoji map and fallback with two built-in symbol arts (`book`, `map`) next to the SVG arts:

```tsx
// The small filled icons Today's built-in rows draw: home.html's sun / bubble / leaf SVGs, plus SF Symbols for book and map.
import React from 'react';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { SvgXml } from 'react-native-svg';

const wrap = (p: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${p}</svg>`;
const ART: Record<string, string> = {
  /* keep the existing sun / bubble / leaf strings verbatim */
};
const SYMBOL: Record<string, [SymbolViewProps['name'], string]> = {
  book: ['book.closed.fill', '#c98a4b'],
  map: ['map.fill', '#6fa35b'],
};

export function TodayArt({ art, size = 26 }: { art: string; size?: number }): React.JSX.Element | null {
  const xml = ART[art];
  if (xml) return <SvgXml xml={xml} width={size} height={size} accessible={false} />;
  const symbol = SYMBOL[art];
  return symbol ? <SymbolView name={symbol[0]} size={size * 0.85} tintColor={symbol[1]} weight="semibold" /> : null;
}
```

- [ ] **Step 2: Create `RowIcon.tsx`**

```tsx
// One icon for any Today row: a built-in art, an exercise's registry symbol in its category colour, or a habit's icon.
import React from 'react';
import { ExerciseIcon } from '@/src/components/exercise/ExerciseIcon';
import { getExerciseConfig } from '@/src/data/exerciseRegistry';
import type { ExerciseCategory } from '@/src/types/exerciseFlow';
import { HabitIcon } from '@/src/utils/habitIconMapper';
import type { RowIcon } from '../../../data/todayTasks';
import { TodayArt } from './TodayArt';

const CATEGORY_TINT: Record<ExerciseCategory, string> = {
  cbt_core: '#8f84c4',
  mindfulness: '#6fa35b',
  anxiety: '#5aa9e6',
  overthinking: '#e08a3c',
};

export function RowIconView({ icon, size = 26 }: { icon: RowIcon; size?: number }): React.JSX.Element | null {
  switch (icon.kind) {
    case 'art': return <TodayArt art={icon.art} size={size} />;
    case 'habit': return <HabitIcon icon={icon.icon} size={size * 0.85} />;
    case 'exercise': {
      const category = getExerciseConfig(icon.type)?.category;
      return <ExerciseIcon type={icon.type} size={size} color={category ? CATEGORY_TINT[category] : '#5f7f58'} />;
    }
  }
}
```

- [ ] **Step 3: `TodayRow.tsx` — icon and anchor**

Imports: drop `TaskKind`, `TodayArt`; add `import type { EarnKind } from '@/src/domains/companion';` and `import { RowIconView } from './RowIcon';`.

```tsx
export interface TodayRowProps { row: TodayRowVM; onPress: () => void; onMore: () => void; onAnchor?: (earn: EarnKind, view: HostInstance | null) => void }

export function TodayRow({ row, onPress, onMore, onAnchor }: TodayRowProps): React.JSX.Element {
  // stable while the row and `onAnchor` are, so React only re-runs it on attach and detach (null clears the slot)
  const { earn } = row;
  const anchor = useCallback((view: HostInstance | null): void => { if (earn) onAnchor?.(earn, view); }, [onAnchor, earn]);
```

Change the Pressable's accessibility role to `row.target?.type === 'route' || row.target?.type === 'exercise' ? 'link' : 'button'`, and the tile body to:

```tsx
{row.done ? <SymbolView name="checkmark" size={18} tintColor="#ffffff" weight="heavy" /> : <RowIconView icon={row.icon} size={24} />}
```

- [ ] **Step 4: `TodayCard.tsx` — prop type**

Replace `import type { TaskKind, TodayRowVM } ...` with `import type { TodayRowVM } ...` plus `import type { EarnKind } from '@/src/domains/companion';`, and the prop:

```ts
  onAnchor?: (earn: EarnKind, view: HostInstance | null) => void;
```

- [ ] **Step 5: Checkpoint** — typecheck; the four files clean (CompanionDeck may still error until Task 5).

---

### Task 5: Container wiring (`CompanionDeck.tsx`)

**Files:**
- Modify: `src/domains/home/ui/containers/CompanionDeck.tsx:1-70`

**Interfaces:**
- Consumes: `rowsFor`, `TodayRowVM`, `RowTarget` (Task 1); `useExercisesDoneToday` (Task 3); `useHabits` (`@/hooks/data/useHabits`), `useHabitCompletions` (`@/hooks/data/useHabitCompletions`), `useFreemiumGate` (`@/src/hooks/useFreemiumGate`), `trackRecentExercise` (`@/src/hooks/useRecentExercises`), `buildExerciseRoute` (`@/src/screens/ExercisesScreen/exerciseScreenUtils`), `PRO_EXERCISE_TYPES` (`@/src/data/exerciseRegistry`).
- Produces: `TodaySheetHost` receives `hasPro: boolean`, `onGate: () => Promise<boolean>` (Task 6 reads them).

- [ ] **Step 1: Imports and data**

Add imports:

```ts
import * as Haptics from 'expo-haptics';
import { useHabits } from '@/hooks/data/useHabits';
import { useHabitCompletions } from '@/hooks/data/useHabitCompletions';
import { PRO_EXERCISE_TYPES } from '@/src/data/exerciseRegistry';
import { useFreemiumGate } from '@/src/hooks/useFreemiumGate';
import { trackRecentExercise } from '@/src/hooks/useRecentExercises';
import { buildExerciseRoute } from '@/src/screens/ExercisesScreen/exerciseScreenUtils';
import type { ExerciseType } from '@/src/types/exerciseFlow';
import { useExercisesDoneToday } from '../../data/useExercisesDoneToday';
import { useToday } from '../../data/useToday';
```

Inside the component, after `useMoodCheckIn`:

```ts
  const day = useToday();
  const today = useMemo(() => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d); }, [day]);
  const doneExercises = useExercisesDoneToday();
  const { habits } = useHabits();
  const { getHabitsWithStatus, toggleHabitCompletion } = useHabitCompletions(today);
  const { hasPro, requirePro } = useFreemiumGate();
  const inFlight = useRef(new Set<string>());
```

Remove the `ticks` state (habits no longer tick locally). Add `useMemo` to the React import.

- [ ] **Step 2: Rows**

```ts
  const rows = rowsFor(tasks, getHabitsWithStatus(habits), {
    skipped,
    countOf: (t) => (t.kind === 'checkin' && mood ? 1 : 0),
    doneExercises,
    isLocked: (type) => PRO_EXERCISE_TYPES.has(type) && !hasPro,
    phase: snapshot?.phase,
  });
```

- [ ] **Step 3: Tap handling**

```ts
  const openExercise = useCallback(async (type: ExerciseType, locked: boolean) => {
    if (locked && !(await requirePro('exercise'))) return;
    void trackRecentExercise(type);
    router.push(buildExerciseRoute(type) as never);
  }, [requirePro]);

  const toggleHabit = useCallback(async (habitId: string, done: boolean, name: string) => {
    if (inFlight.current.has(habitId)) return; // a second tap while saving would undo the first
    inFlight.current.add(habitId);
    try {
      if (await toggleHabitCompletion(habitId, done, name) && !done) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } finally {
      inFlight.current.delete(habitId);
    }
  }, [toggleHabitCompletion]);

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
      router.push({ pathname: '/tabs/screens/habits-modal/details', params: { id: row.target.habitId } } as never);
      return;
    }
    setSheet({ kind: 'task', id: row.id });
  }, []);
```

Check the details route's param name before wiring: open `src/components/habits/HabitsSection.tsx:50-56` and use the exact `params` key it passes (replace `id` above if it differs).

- [ ] **Step 4: JSX**

`TodayCard` gets `onMore={(id) => { const row = rows.find((r) => r.id === id); if (row) onMore(row); }}`. `TodaySheetHost` gets two new props:

```tsx
        hasPro={hasPro}
        onGate={() => requirePro('exercise')}
```

- [ ] **Step 5: Checkpoint** — typecheck; `CompanionDeck.tsx` clean except `TodaySheetHost` prop errors (fixed in Task 6).

Manual (after Task 6): free account, tap a Pro exercise row → paywall; habit row double tap → one toggle; signed-out → no habit rows.

---

### Task 6: Sheets — add, editor, list

**Files:**
- Modify: `src/domains/home/ui/presentation/views/TodaySheetHost.tsx`
- Modify: `src/domains/home/ui/presentation/views/TaskTemplates.tsx` (whole file)
- Modify: `src/domains/home/ui/presentation/views/TaskEditor.tsx:7,11,79-86`
- Modify: `src/domains/home/ui/presentation/views/TaskList.tsx`

**Interfaces:**
- Consumes: `BUILT_IN`, `KIND`, `newDraft`, `newExerciseDraft`, `TodayTask` (Task 1); `RowIconView` (Task 4); `hasPro`, `onGate` (Task 5); `getExercisesGrouped`, `PRO_EXERCISE_TYPES`.
- Produces: `TaskTemplates({ onPick, chosen, hasPro, onGate, signedIn })`.

- [ ] **Step 1: `TodaySheetHost.tsx`**

Add to `TodaySheetHostProps`:

```ts
  hasPro: boolean;
  onGate: () => Promise<boolean>;
```

Destructure them and add `const { user } = useAuth();` (import from `@/src/context/AuthContext`). Render templates as:

```tsx
      {sheet?.kind === 'add' && (
        <TaskTemplates
          onPick={editing}
          chosen={new Set(state.tasks.flatMap((t) => (t.exerciseType ? [t.exerciseType] : [])))}
          hasPro={hasPro}
          onGate={onGate}
          signedIn={!!user}
          onNewHabit={() => { close(); router.push('/tabs/screens/habits-modal/add' as never); }}
        />
      )}
```

and `TaskList` as `<TaskList ... onManageHabits={user ? () => { close(); router.push('/tabs/screens/habits' as never); } : undefined} />` — before wiring, find the Habits screen route with `/usr/bin/grep -rn "HabitsSection" app src | head` and use the route that renders `HabitsSection`; if Habits only lives inside another screen, push that screen's route. Import `router` from `expo-router`.

- [ ] **Step 2: `TaskTemplates.tsx`**

```tsx
// home.html `SHEETS.add` on real content: the built-in practice rows, every exercise in the registry grouped by category
// (Pro ones locked for free accounts), and a door to create a real habit. Picking a row opens the task editor on a draft.
import React from 'react';
import { Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { getExercisesGrouped, PRO_EXERCISE_TYPES } from '@/src/data/exerciseRegistry';
import type { ExerciseType } from '@/src/types/exerciseFlow';
import { BUILT_IN, KIND, newDraft, newExerciseDraft, type TodayTask } from '../../../data/todayTasks';
import { RowIconView } from '../components/RowIcon';
import { SheetRow, Subhead } from './TodaySheetParts';

const GROUPS = getExercisesGrouped();

export interface TaskTemplatesProps {
  onPick: (draft: TodayTask) => void;
  /** exercises already on the list: shown ticked, not added twice */
  chosen: ReadonlySet<ExerciseType>;
  hasPro: boolean;
  /** shows the paywall; true once the user has Pro */
  onGate: () => Promise<boolean>;
  signedIn: boolean;
  onNewHabit: () => void;
}

export function TaskTemplates({ onPick, chosen, hasPro, onGate, signedIn, onNewHabit }: TaskTemplatesProps): React.JSX.Element {
  const pickExercise = async (type: ExerciseType): Promise<void> => {
    if (chosen.has(type)) return;
    if (PRO_EXERCISE_TYPES.has(type) && !hasPro && !(await onGate())) return;
    onPick(newExerciseDraft(type));
  };
  return (
    <>
      <Subhead>Your practice</Subhead>
      <View className="mt-3 gap-2">
        {BUILT_IN.map((k) => (
          <SheetRow key={k} icon={<RowIconView icon={{ kind: 'art', art: KIND[k].art }} />} title={KIND[k].title} sub={KIND[k].area} onPress={() => onPick(newDraft(k))} />
        ))}
      </View>
      {GROUPS.map((g) => (
        <React.Fragment key={g.category}>
          <Subhead>{g.label}</Subhead>
          <View className="mt-3 gap-2">
            {g.exercises.map((e) => {
              const type = e.type as ExerciseType;
              const locked = PRO_EXERCISE_TYPES.has(type) && !hasPro;
              const on = chosen.has(type);
              return (
                <SheetRow
                  key={type}
                  icon={<RowIconView icon={{ kind: 'exercise', type }} />}
                  title={e.title}
                  sub={on ? 'On your list' : e.duration}
                  trailing={on ? <SymbolView name="checkmark.circle.fill" size={20} tintColor="#5f7f58" />
                    : locked ? <SymbolView name="lock.fill" size={15} tintColor="#a3a3a3" /> : undefined}
                  onPress={() => void pickExercise(type)}
                />
              );
            })}
          </View>
        </React.Fragment>
      ))}
      {signedIn && (
        <>
          <Subhead>Habits</Subhead>
          <View className="mt-3 gap-2">
            <SheetRow icon={<SymbolView name="plus.circle.fill" size={24} tintColor="#44633f" />} title="New habit" sub="Your habits show on Today by themselves" onPress={onNewHabit} />
          </View>
        </>
      )}
    </>
  );
}
```

- [ ] **Step 3: `SheetRow` trailing slot** (`TodaySheetParts.tsx:17-28`)

```tsx
export interface SheetRowProps { icon: React.ReactNode; title: string; sub?: string; trailing?: React.ReactNode; onPress: () => void }
export function SheetRow({ icon, title, sub, trailing, onPress }: SheetRowProps): React.JSX.Element {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="min-h-14 flex-row items-center gap-3 rounded-2xl bg-happy-surface-2 px-3 py-2">
      <View className="w-8 items-center">{icon}</View>
      <View className="min-w-0 flex-1">
        <Text className="text-t-sub font-bold text-happy-label">{title}</Text>
        {sub ? <Text className="text-t-foot font-semibold text-happy-label-3">{sub}</Text> : null}
      </View>
      {trailing}
    </Pressable>
  );
}
```

- [ ] **Step 4: `TaskEditor.tsx`**

- Import line 7 becomes `import { REPEAT, type Repeat, type TodayTask } from '../../../data/todayTasks';`.
- Delete `const KINDS = ...` (line 11).
- Delete the `<Field label="Icon">` and `<Field label="Counts when you">` blocks.
- Name field: add `editable={t.kind !== 'exercise'}` to the `TextInput` and, when not editable, the class `opacity-60`.
- "Times a day" field: render only when `t.kind !== 'exercise'`.

- [ ] **Step 5: `TaskList.tsx`**

- Imports: keep `KIND, subLine`; replace `TodayArt` with `RowIconView` (`../components/RowIcon`); add `getExerciseConfig` from `@/src/data/exerciseRegistry`.
- Row icon: `icon={<RowIconView icon={t.kind === 'exercise' && t.exerciseType ? { kind: 'exercise', type: t.exerciseType } : { kind: 'art', art: t.kind === 'exercise' ? 'leaf' : KIND[t.kind].art }} size={28} />}`.
- Title: `t.kind === 'exercise' && t.exerciseType ? getExerciseConfig(t.exerciseType)?.title ?? t.title : t.title`.
- New optional prop `onManageHabits?: () => void`; after the Add button:

```tsx
      {onManageHabits && (
        <Pressable onPress={onManageHabits} accessibilityRole="button" className="mt-2 min-h-11 items-center justify-center active:opacity-60">
          <Text className="text-t-sub font-bold text-happy-accent dark:text-happy-label">Manage habits</Text>
        </Pressable>
      )}
```

- [ ] **Step 6: Checkpoint** — full typecheck: `315`, no `domains/home` lines.

---

### Task 7: Sweep and device verification

**Files:** none new.

- [ ] **Step 1: No stale references**

Run: `/usr/bin/grep -rnE "HABITS\b|EMOJIS|'practice'|'habit'|kind === 'catch'|taskKind|newDraft\('habit'" src/domains/home`
Expected: no output.

- [ ] **Step 2: Typecheck** — `315`, no `domains/home` lines.

- [ ] **Step 3: Device checklist (iOS simulator, user runs)**

1. Fresh install: Today shows Check in, Thought Catcher, One calm minute, Write in your journal.
2. Old build's list containing "Catch a thought" + "Try a CBT exercise" + a fake habit → after update: Thought Catcher present, the other two gone.
3. "+" → Add to today: Your practice (4), CBT Core / Mindfulness / Anxiety / Overthinking with real icons and durations, Habits → New habit. No `?` boxes.
4. Add Box Breathing → appears; finish it → back on Home the row is ticked.
5. Free account: Pro exercise shows a lock; tap → paywall; cancel → nothing added.
6. Create a habit via New habit → it appears on Today; tap → ticked; Habits screen shows it done; tap again → unticked. Rapid double tap → single change.
7. Habit row "⋯" → habit details.
8. Thought Catcher during charging shows the +10 Energy badge; finishing it bursts as before. Check-in and calm unchanged.
9. Sign out → no habit rows, no Habits section; exercises still listed.
10. Leave Home open past midnight (or change device date and foreground) → ticks clear, skips reset.
