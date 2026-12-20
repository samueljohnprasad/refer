// home.html's single `#sheet`: one native SwiftUI sheet whose title and body change with `sheet`. The Today list's four
// sheets (edit today, add, the task editor, a row's actions) swap into it without closing, as the prototype's `openSheet` does.
import React, { useRef } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { NativeSheet } from '@/src/components/ui/happy-home/NativeSheet';
import { useAuth } from '@/src/context/AuthContext';
import type { TodayTask } from '../../../data/todayTasks';
import type { TodayTasksState } from '../../../data/useTodayTasks';
import type { Mood } from '../../../domain/moods';
import type { MoodKey } from '../components/FaceIcon';
import { MoodFaces } from '../components/MoodFaces';
import { CalmBody } from './CalmBody';
import { TaskActions } from './TaskActions';
import { TaskEditor } from './TaskEditor';
import { TaskList } from './TaskList';
import { TaskTemplates } from './TaskTemplates';

export type DeckSheet =
  | { kind: 'checkin' }
  | { kind: 'calm' }
  | { kind: 'tasks' }
  | { kind: 'add' }
  | { kind: 'edit'; draft: TodayTask; isNew: boolean }
  | { kind: 'task'; id: string };

export interface TodaySheetHostProps {
  sheet: DeckSheet | null;
  setSheet: (s: DeckSheet | null) => void;
  state: TodayTasksState;
  night: boolean;
  mood: MoodKey | null;
  onPick: (m: Mood) => void;
  onCalmDone: () => void;
  hasPro: boolean;
  /** shows the paywall for a Pro exercise; true once the user has Pro */
  onGate: () => Promise<boolean>;
  /** shows the paywall when a free account is at its habit limit; true when it may add one */
  onGateHabit: () => Promise<boolean>;
}

function titleOf(sheet: DeckSheet | null, night: boolean, mood: MoodKey | null, state: TodayTasksState): string {
  if (!sheet) return '';
  switch (sheet.kind) {
    case 'calm': return 'One calm minute';
    case 'tasks': return 'Edit today';
    case 'add': return 'Add to today';
    case 'edit': return sheet.isNew ? 'New task' : 'Edit task';
    case 'task': return state.tasks.find((t) => t.id === sheet.id)?.title ?? '';
    default: return night ? (mood ? 'Today was…' : 'How was today?') : (mood ? 'Today is…' : 'How’s today going?');
  }
}

export function TodaySheetHost({ sheet, setSheet, state, night, mood, onPick, onCalmDone, hasPro, onGate, onGateHabit }: TodaySheetHostProps): React.JSX.Element {
  const { user } = useAuth();
  const close = (): void => setSheet(null);
  // push only once the sheet has finished dismissing (`onDismiss`), never in the same tick as the close
  const pending = useRef<string | null>(null);
  const goTo = (href: string): void => { pending.current = href; close(); };
  const onDismiss = (): void => {
    const href = pending.current;
    pending.current = null;
    if (href) router.push(href as never);
  };
  const newHabit = async (): Promise<void> => { if (await onGateHabit()) goTo('/tabs/screens/habits-modal/add'); };
  const editing = (t: TodayTask): void => setSheet({ kind: 'edit', draft: t, isNew: !state.tasks.some((x) => x.id === t.id) });
  const task = sheet?.kind === 'task' ? state.tasks.find((t) => t.id === sheet.id) : undefined;
  return (
    <NativeSheet visible={sheet !== null} title={titleOf(sheet, night, mood, state)} resetKey={sheet?.kind} onClose={close} onDismiss={onDismiss}>
      {/* `.sheet .faces` sits 16 below the title, not the card's 12 */}
      {sheet?.kind === 'checkin' && <View className="mt-1"><MoodFaces mood={mood} onPick={(m) => { onPick(m); close(); }} /></View>}
      {sheet?.kind === 'calm' && <CalmBody onDone={onCalmDone} />}
      {sheet?.kind === 'tasks' && (
        <TaskList
          tasks={state.tasks}
          onEdit={editing}
          onReorder={state.reorder}
          onAdd={() => setSheet({ kind: 'add' })}
          onManageHabits={user ? () => goTo('/tabs/journal?tab=habits') : undefined} // the Journal tab holds the Habits segment
        />
      )}
      {sheet?.kind === 'add' && (
        <TaskTemplates
          onPick={editing}
          chosen={new Set(state.tasks.flatMap((t) => (t.exerciseType ? [t.exerciseType] : [])))}
          hasPro={hasPro}
          onGate={onGate}
          signedIn={!!user}
          onNewHabit={() => void newHabit()}
        />
      )}
      {sheet?.kind === 'edit' && (
        <TaskEditor
          key={sheet.draft.id}
          draft={sheet.draft}
          isNew={sheet.isNew}
          onSave={(t) => { state.upsert(t); close(); }}
          onTogglePause={(t) => { state.togglePause(t.id); close(); }}
          onDelete={(t) => { state.remove(t.id); close(); }}
        />
      )}
      {sheet?.kind === 'task' && task && (
        <TaskActions
          task={task}
          skipped={state.skipped.includes(task.id)}
          onSkip={() => { state.toggleSkip(task.id); close(); }}
          onEdit={() => editing(task)}
          onTogglePause={() => { state.togglePause(task.id); close(); }}
        />
      )}
    </NativeSheet>
  );
}
