// home.html's Today list model (AD-C18): a list the user edits. Built-in kinds (check in, journal, calm) and real
// exercises live in the list; the user's real habits are merged in at render time and never stored here. Done state comes
// from real records (exercise_entries, habit_completions) through RowContext, so this file stays pure: no hooks, no I/O.
import { RUNG, type EarnKind, type Phase } from '@/src/domains/companion';
import { getExerciseConfig, hasExerciseConfig } from '@/src/data/exerciseRegistry';
import type { ExerciseType } from '@/src/types/exerciseFlow';
import type { HabitWithStatus } from '@/src/types/habits';

export type TaskKind = 'checkin' | 'journal' | 'calm' | 'exercise';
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
 * and `habit` had no real target and `lesson` pointed at the hidden Journeys tab, so all three are dropped; an exercise
 * this build does not know is dropped. Idempotent, so the
 * migrated list simply overwrites the old one on the next save.
 */
export function migrateTask(raw: unknown): unknown | null {
  const t = raw as { kind?: unknown; exerciseType?: unknown } | null;
  if (!t || typeof t !== 'object') return null;
  if (t.kind === 'catch') return { ...t, kind: 'exercise', exerciseType: 'thought_catcher', title: exerciseTitle('thought_catcher'), times: 1 };
  if (t.kind === 'practice' || t.kind === 'habit' || t.kind === 'lesson') return null;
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
  const times = t.kind === 'exercise' ? 1 : t.times;
  const n = t.kind === 'exercise' ? Number(!!t.exerciseType && ctx.doneExercises.has(t.exerciseType)) : ctx.countOf(t);
  const done = n >= times;
  const earn = earnKindOf(t);
  const paid = pay && earn && !skip && !(t.kind === 'checkin' && done) ? pay : null; // the first check-in of a day pays once
  const exercise = t.kind === 'exercise' && t.exerciseType ? getExerciseConfig(t.exerciseType) : undefined;
  return {
    id: t.id,
    title: exercise?.title ?? t.title,
    icon: exercise ? { kind: 'exercise', type: exercise.type } : { kind: 'art', art: t.kind === 'exercise' ? 'leaf' : KIND[t.kind].art },
    done,
    skipped: skip,
    sub: skip ? 'Skipped today' : times > 1 ? `${Math.min(n, times)} of ${times} today` : done ? 'Done' : exercise?.duration,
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
  sub: h.isCompleted ? 'Done' : undefined,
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
