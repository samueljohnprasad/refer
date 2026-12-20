// home.html `SHEETS.task`: the row's ⋯ actions, as one settings-style card.
import React from 'react';
import { Pressable, Text } from 'react-native';
import { subLine, type TodayTask } from '../../../data/todayTasks';
import { Card, Fine, Lede } from './TodaySheetParts';

const Action = ({ label, onPress }: { label: string; onPress: () => void }): React.JSX.Element => (
  <Pressable accessibilityRole="button" onPress={onPress} className="min-h-14 justify-center px-4 active:opacity-60">
    <Text className="text-t-body font-nunito-bold text-happy-label">{label}</Text>
  </Pressable>
);

export interface TaskActionsProps {
  task: TodayTask;
  skipped: boolean;
  onSkip: () => void;
  onEdit: () => void;
  onTogglePause: () => void;
}

export function TaskActions({ task, skipped, onSkip, onEdit, onTogglePause }: TaskActionsProps): React.JSX.Element {
  return (
    <>
      <Lede>{subLine(task)}</Lede>
      <Card inset={16}>
        <Action label={skipped ? 'Undo skip' : 'Skip today'} onPress={onSkip} />
        <Action label="Edit" onPress={onEdit} />
        <Action label={task.paused ? 'Resume' : 'Pause for now'} onPress={onTogglePause} />
      </Card>
      <Fine>Skipping is fine. It pays nothing and takes nothing away.</Fine>
    </>
  );
}
