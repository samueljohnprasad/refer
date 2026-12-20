# Today list: real exercises and real habits

Date: 2026-12-12 · Branch: engagement-logging-recall · Platform: iOS only

## Problem

Home's Today card and its "Add to today" sheet run on fixture data. `todayTasks.ts` defines seven generic kinds
(`checkin`, `journal`, `catch`, `practice`, `calm`, `habit`, `lesson`) stored in AsyncStorage. "Try a CBT exercise"
opens the Exercises tab with no link to a specific exercise, "done" is never read from what the user actually did, and
the Habits section is a hard-coded list (`HABITS`) that ticks in memory for the session and ignores the real habits
system. Habit emojis render as missing-glyph boxes.

The app already has both real systems:

- **Exercises:** 14 configs in `src/data/exerciseRegistry.ts` (CBT Core, Mindfulness, Anxiety, Overthinking), each
  with a flow at `/tabs/screens/exercise-flow?type=…`. Completions land in `exercise_entries`
  (`exercise_type`, `status`, `selected_date`); `countsAsPractice` decides what counts.
- **Habits:** `useHabits` (CRUD, React Query `[HABITS_QUERY_KEY, userId]`), `useHabitCompletions(date)`
  (`getHabitsWithStatus`, `toggleHabitCompletion`), schedules, reminders, SF Symbol icons
  (`habitIconMapper.tsx`), add/details screens under `/tabs/screens/habits-modal/`.

## Goal

"Add to today" offers the app's real content. Every Today row's done state comes from a real record.

Success criteria:

1. The add sheet lists all 14 exercises grouped by category, with their registry title, icon and duration.
2. An exercise row opens that exercise's flow and ticks itself once a completed entry of that type exists for today.
3. Every real habit scheduled for today appears on Today automatically; tapping toggles its real completion.
4. No fixture habits, no `?` glyph boxes, no generic "Try a CBT exercise".
5. Existing users keep their list: a stored `catch` task becomes the Thought Catcher exercise; nothing crashes on old data.
6. Rewards are unchanged: check-in, Thought Catcher and calm still pay Energy/Bamboo exactly as today.

## Non-goals (later)

- "Next lesson" reading the real Journey path (option C).
- Journal "done" from journal entries.
- Paying Energy/Bamboo for other exercises or habits.
- Syncing the Today list itself to the backend.

## Decisions

| Topic | Decision |
|---|---|
| Habits on Today | Automatic: every habit scheduled today, from the real tables. Not stored in the Today list. |
| Exercises on Today | One task per exercise (`kind: 'exercise'`, `exerciseType`). Stored in the local Today list. |
| Architecture | Local list for user-chosen tasks; live queries for done state; habits derived, never copied. |
| Pro exercises | Listed with a lock in the add sheet. Picking one calls `requirePro('exercise')` instead of adding. A Today row for a Pro exercise the user can no longer open (lapsed Pro) also routes through `requirePro`. |
| Habit row "⋯" | Opens the real habit details screen. Skip/pause stay Today-task-only features. |
| Not signed in | Habit queries are disabled without a session: no habit rows, and the add sheet hides its Habits section. |
| Tests | None (project rule). Verification is typecheck plus a device checklist. |

## Design

### 1. Data model (`src/domains/home/data/todayTasks.ts`)

```ts
export type TaskKind = 'checkin' | 'journal' | 'calm' | 'lesson' | 'exercise';

export interface TodayTask {
  id: string;
  kind: TaskKind;
  title: string;            // ignored for 'exercise': the registry title is shown
  exerciseType?: ExerciseType; // required when kind === 'exercise'
  times: number;
  repeat: Repeat;
  remind?: string;
  paused?: boolean;
}
```

- `KIND` keeps the four built-in kinds; `exercise` resolves title/icon/duration from `getExerciseConfig`.
- Removed: `catch`, `practice`, `habit`, `HABITS`, `EMOJIS`, the `emoji` field, `newDraft('habit', …)`.
- `SEED`: Check in, Thought Catcher (`exercise`/`thought_catcher`), One calm minute, Write in your journal.
- `earnKindOf(task): EarnKind | undefined` — `checkin`, `calm`, and `exercise`+`thought_catcher` → `'catch'`. This is
  the single place mapping tasks to the Companion's reward rungs and to reward-burst anchors.

### 2. Loading old data (`useTodayTasks.ts`)

`parseTasks` runs a pure `migrateTask(raw)` before validation:

- `kind: 'catch'` → `{ kind: 'exercise', exerciseType: 'thought_catcher' }`, other fields kept.
- `kind: 'practice' | 'habit'` → dropped (no real target to map to).
- `kind: 'exercise'` without a known `exerciseType` (`hasExerciseConfig`) → dropped.

The migrated list is written back on the next save, so migration is idempotent and needs no version flag.

### 3. Done state

New hook `src/domains/home/data/useExercisesDoneToday.ts`:

- React Query key `['exercise_entry_status', 'today', userId, ymd]`. The `exercise_entry_status` prefix is already
  invalidated by `useExerciseMutation` on every save, so a finished exercise ticks its row with no extra wiring.
- Query: `exercise_entries` for the user, `select exercise_type, status, selected_date`, filtered to today's local
  date range; result reduced with `countsAsPractice` + `localDay` into `ReadonlySet<ExerciseType>`.
- `ymd` comes from a small `useToday()` hook that re-renders on app foreground and at local midnight, so a list left
  open overnight resets. `useTodayTasks`' skip key uses the same day.

Done rules (in `rowsFor`):

| Row | Done when |
|---|---|
| checkin | today's mood is logged (unchanged) |
| calm | its sheet finished this session (unchanged) |
| exercise | `doneExercises.has(task.exerciseType)` |
| journal, lesson | never auto (unchanged; non-goal) |
| habit | `HabitWithStatus.isCompleted` |

### 4. View model (`rowsFor`)

`rowsFor(tasks, habits, ctx)` returns one list: due tasks (skipped last), then today's habits in their `sortOrder`.
Each `TodayRowVM` carries a discriminated `target` instead of `route` + `taskKind`:

```ts
type RowTarget =
  | { type: 'sheet'; sheet: 'checkin' | 'calm' }
  | { type: 'route'; href: string }                       // journal, lesson
  | { type: 'exercise'; exerciseType: ExerciseType; locked: boolean }
  | { type: 'habit'; habitId: string; name: string; done: boolean };
```

Plus `icon: { kind: 'art'; art: string } | { kind: 'exercise'; type } | { kind: 'habit'; icon: string }` so
`TodayArt` draws the registry/habit icons (`ExerciseIcon`, `HabitIcon`) instead of raw emoji, and `earn?: EarnKind`
for the badge and burst anchor. `rowsFor` stays pure: no hooks, no I/O, no clock read.

### 5. Container (`CompanionDeck.tsx`)

- Reads `useTodayTasks`, `useExercisesDoneToday`, `useHabits` + `useHabitCompletions(today)`, `useFreemiumGate`.
- `onRow` switches on `target.type`:
  - `sheet` → open the sheet; `route` → `router.push`.
  - `exercise` → `locked ? requirePro('exercise') : router.push({ pathname: '/tabs/screens/exercise-flow', params: { type } })`
    via the existing `buildExerciseRoute` and `trackRecentExercise`.
  - `habit` → `toggleHabitCompletion(id, done, name)` with a per-habit in-flight guard (a second tap while the
    mutation runs is ignored) and a success haptic; failure shows nothing new (the hook already reports errors).
- `onMore`: task rows open the task sheet as today; habit rows push `/tabs/screens/habits-modal/details?id=…`.

### 6. Add sheet (`TaskTemplates.tsx`)

- **Your practice:** Check in, Write in your journal, One calm minute, Next lesson.
- **Exercises:** `getExercisesGrouped()` → one subhead per category, rows with `ExerciseIcon`, title, duration; Pro
  rows show a lock and gate on pick. Exercises already on the list show a check and are not added twice.
- **Habits** (signed in only): "New habit" row → `/tabs/screens/habits-modal/add`. Created habits appear on Today
  automatically through the shared React Query cache.
- Picking a practice or exercise row opens `TaskEditor` on the draft as today.

### 7. Editor (`TaskEditor.tsx`)

- Remove the Icon and "Counts when you" fields (the kind is fixed by what was picked).
- Name is read-only for `exercise` (shows the registry title); editable for built-in kinds.
- How often, Reminder, Pause, Delete unchanged. Times a day stays for built-in kinds; fixed at 1 for exercises.

### 8. Task list sheet (`TaskList.tsx`)

Icons switch to the row icon model from section 4. Habits are not listed here (they are managed in the Habits
screen); a footer link "Manage habits" opens it.

## Error and edge handling

- Exercise query loading/error: rows render not-done; no spinner, no error UI on Home (the list stays usable).
- Habit queries loading: habit rows appear when ready; no layout jump because they render after tasks.
- Unknown `exerciseType` from a future build: dropped on load (section 2), never rendered.
- Removed exercise from the registry: same as above.
- Lapsed Pro: row stays, tap gates.
- Midnight while open: `useToday` changes `ymd`, both queries re-key, skips reset.
- Guest/anonymous with no session: no habit rows or habit section; exercises still work (entries are per-user, so
  without a user id the done set is empty).

## Files

| File | Change |
|---|---|
| `src/domains/home/data/todayTasks.ts` | model, `KIND`, `SEED`, `migrateTask`, `earnKindOf`, `rowsFor` with targets |
| `src/domains/home/data/useTodayTasks.ts` | migrate on parse; day from `useToday` |
| `src/domains/home/data/useExercisesDoneToday.ts` | new |
| `src/domains/home/data/useToday.ts` | new: local day that updates on foreground and midnight |
| `src/domains/home/ui/containers/CompanionDeck.tsx` | wire habits, exercises, gate, targets |
| `src/domains/home/ui/presentation/components/TodayRow.tsx` | icon model, `earn` anchor |
| `src/domains/home/ui/presentation/components/TodayArt.tsx` | draw exercise / habit icons |
| `src/domains/home/ui/presentation/views/TaskTemplates.tsx` | real catalog, habits entry |
| `src/domains/home/ui/presentation/views/TaskEditor.tsx` | drop icon/kind fields, read-only exercise name |
| `src/domains/home/ui/presentation/views/TaskList.tsx` | icon model, manage-habits link |
| `src/domains/home/ui/presentation/views/TodaySheetHost.tsx` | pass gate/catalog through as needed |
| onboarding `H10TodayScreen.tsx` | follows the new `TodayCard` props if they change |

## Verification

- `npx tsc --noEmit -p .` stays at the 315-error baseline with none in touched files.
- Device checklist: add each category's exercise; finish one, row ticks on return; create a habit in Habits, it shows
  on Today; tick/untick a habit, Habits screen agrees; old stored list with `catch` loads as Thought Catcher; Pro
  exercise on a free account opens the paywall; check-in/catch/calm rewards still burst.
