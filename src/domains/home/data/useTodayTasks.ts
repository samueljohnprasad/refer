// The Today list on the device (home.html `happy.tasks` / `happy.skips`). ponytail: AsyncStorage only; Phase 2 syncs it.
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { KIND, SEED, migrateTask, type TodayTask } from './todayTasks';
import { useToday } from './useToday';
import { hasExerciseConfig } from '@/src/data/exerciseRegistry';

const TASKS_KEY = '@happy/home_tasks';
const SKIPS_KEY = '@happy/home_skips';
const NONE: string[] = [];

interface Skips { day: string; ids: string[] }
const NO_SKIPS: Skips = { day: '', ids: NONE };

const HH_MM = /^([01]\d|2[0-3]):[0-5]\d$/;
const KINDS = new Set<string>([...Object.keys(KIND), 'exercise']);

// an element that cannot be drawn or edited (no id or title, a kind this build does not know, an exercise this build does
// not ship, a reminder that is not HH:MM) is dropped, not thrown on
const isTask = (t: unknown): t is TodayTask => {
  const x = t as Partial<TodayTask> | null;
  return typeof x?.id === 'string' && typeof x.title === 'string' && typeof x.kind === 'string' && KINDS.has(x.kind)
    && (x.kind !== 'exercise' || (typeof x.exerciseType === 'string' && hasExerciseConfig(x.exerciseType)))
    && (x.remind === undefined || (typeof x.remind === 'string' && HH_MM.test(x.remind)));
};
// an old list can hold several `catch` tasks, which migrate to the same exercise: keep the first of each
const parseTasks = (saved: unknown): TodayTask[] | null =>
  (Array.isArray(saved)
    ? saved.map(migrateTask).filter(isTask).filter((t, i, all) => !t.exerciseType || all.findIndex((x) => x.exerciseType === t.exerciseType) === i)
    : null);
const parseSkips = (saved: unknown): Skips | null => {
  const s = saved as Partial<Skips> | null;
  return s && typeof s.day === 'string' && Array.isArray(s.ids) ? { day: s.day, ids: s.ids } : null;
};

// corrupt JSON, or a value of the wrong shape, reads as nothing saved
const decode = <T>(raw: string | null, parse: (saved: unknown) => T | null): T | null => {
  try {
    return raw ? parse(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};

type Edit<T> = (value: T) => T;
interface Stored<T> { value: T; loaded: boolean; dirty: boolean; pending: Edit<T>[] }

/**
 * A value kept in AsyncStorage. Every change is a function of the latest value, so rapid taps lose nothing, and a change made
 * before the saved value has arrived is replayed on top of it instead of being overwritten by it. Nothing is written until
 * the user has changed something and the saved value is in.
 */
function usePersisted<T>(key: string, initial: T, parse: (saved: unknown) => T | null): [T, (edit: Edit<T>) => void] {
  const [s, setS] = useState<Stored<T>>({ value: initial, loaded: false, dirty: false, pending: [] });

  useEffect(() => {
    // a read that fails leaves the value unloaded, so nothing is written and the saved list is never replaced by the seed plus one edit
    void AsyncStorage.getItem(key).then(
      (raw) => setS((p) => (p.loaded ? p : { value: p.pending.reduce((v, edit) => edit(v), decode(raw, parse) ?? initial), loaded: true, dirty: p.dirty, pending: [] })),
      () => undefined,
    );
  }, [key, initial, parse]);

  useEffect(() => {
    if (s.loaded && s.dirty) void AsyncStorage.setItem(key, JSON.stringify(s.value));
  }, [key, s.loaded, s.dirty, s.value]);

  const edit = useCallback((fn: Edit<T>) => setS((p) => ({ value: fn(p.value), loaded: p.loaded, dirty: true, pending: p.loaded ? p.pending : [...p.pending, fn] })), []);
  return [s.value, edit];
}

export interface TodayTasksState {
  tasks: TodayTask[];
  /** ids skipped today */
  skipped: string[];
  upsert: (task: TodayTask) => void;
  remove: (id: string) => void;
  /** puts the tasks in this id order; ids it doesn't list keep their place at the end */
  reorder: (ids: string[]) => void;
  togglePause: (id: string) => void;
  toggleSkip: (id: string) => void;
}

export function useTodayTasks(): TodayTasksState {
  const day = useToday();
  const [tasks, editTasks] = usePersisted(TASKS_KEY, SEED, parseTasks);
  const [skips, editSkips] = usePersisted(SKIPS_KEY, NO_SKIPS, parseSkips);
  // read against today's date on every render, so Home left open past midnight starts the new day with nothing skipped
  const skipped = skips.day === day ? skips.ids : NONE;

  const upsert = useCallback((task: TodayTask) => editTasks((l) => (l.some((t) => t.id === task.id) ? l.map((t) => (t.id === task.id ? task : t)) : [...l, task])), [editTasks]);
  const remove = useCallback((id: string) => editTasks((l) => l.filter((t) => t.id !== id)), [editTasks]);
  // ranks by the given order against the latest list, so a task added mid-drag is never dropped
  const reorder = useCallback((ids: string[]) => editTasks((l) => {
    const rank = (t: TodayTask): number => { const i = ids.indexOf(t.id); return i < 0 ? ids.length : i; };
    return [...l].sort((a, b) => rank(a) - rank(b));
  }), [editTasks]);
  const togglePause = useCallback((id: string) => editTasks((l) => l.map((t) => (t.id === id ? { ...t, paused: !t.paused } : t))), [editTasks]);
  const toggleSkip = useCallback((id: string) => editSkips((s) => {
    const ids = s.day === day ? s.ids : NONE;
    return { day, ids: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] };
  }), [editSkips, day]);

  return { tasks, skipped, upsert, remove, reorder, togglePause, toggleSkip };
}
