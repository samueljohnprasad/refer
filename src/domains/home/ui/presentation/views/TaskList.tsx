// home.html `SHEETS.tasks`: every task as a row, dragged by its grip into the order you like (BitePal's "Home layout"),
// then "Add a task". Habits are not listed: they are the user's own and are managed in the Habits screen.
// VoiceOver can't drag, so each row also offers Move up / Move down as accessibility actions.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import Sortable from 'react-native-sortables';
import { Button } from '@/src/components/ui/Button';
import { getExerciseConfig } from '@/src/data/exerciseRegistry';
import { KIND, subLine, type RowIcon, type TodayTask } from '../../../data/todayTasks';
import { RowIconView } from '../components/RowIcon';
import { Lede, Tile } from './TodaySheetParts';

export interface TaskListProps {
  tasks: readonly TodayTask[];
  onEdit: (t: TodayTask) => void;
  /** the task ids in their new order */
  onReorder: (ids: string[]) => void;
  onAdd: () => void;
  /** shown only to a signed-in user, the only one who has habits */
  onManageHabits?: () => void;
}

const titleOf = (t: TodayTask): string => (t.kind === 'exercise' && t.exerciseType ? getExerciseConfig(t.exerciseType)?.title ?? t.title : t.title);
const iconOf = (t: TodayTask): RowIcon => (t.kind === 'exercise' && t.exerciseType
  ? { kind: 'exercise', type: t.exerciseType }
  : { kind: 'art', art: t.kind === 'exercise' ? 'leaf' : KIND[t.kind].art });

export function TaskList({ tasks, onEdit, onReorder, onAdd, onManageHabits }: TaskListProps): React.JSX.Element {
  const ids = tasks.map((t) => t.id);
  const shift = (i: number, by: -1 | 1): void => {
    const j = i + by;
    if (j < 0 || j >= ids.length) return;
    const next = [...ids];
    [next[i], next[j]] = [next[j], next[i]];
    onReorder(next);
  };
  return (
    <>
      <Lede>Tap a task to change it. Drag ≡ to reorder.</Lede>
      <View className="mt-3">
        <Sortable.Grid
          data={[...tasks]}
          keyExtractor={(t) => t.id}
          rowGap={8}
          customHandle
          activeItemScale={1.03}
          onDragEnd={({ data }) => onReorder(data.map((t) => t.id))}
          renderItem={({ item: t, index: i }) => {
            const title = titleOf(t);
            return (
              <View className="flex-row items-center rounded-[20px] bg-happy-surface pr-1">
                <Pressable
                  onPress={() => onEdit(t)}
                  accessibilityRole="button"
                  accessibilityLabel={title}
                  accessibilityActions={[{ name: 'up', label: 'Move up' }, { name: 'down', label: 'Move down' }]}
                  onAccessibilityAction={(e) => shift(i, e.nativeEvent.actionName === 'up' ? -1 : 1)}
                  className="min-h-16 min-w-0 flex-1 flex-row items-center gap-3 py-2.5 pl-4 active:opacity-60"
                >
                  <Tile><RowIconView icon={iconOf(t)} size={28} /></Tile>
                  <View className="min-w-0 flex-1">
                    <Text numberOfLines={1} className="text-t-sub font-nunito-bold text-happy-label">{title}</Text>
                    <Text numberOfLines={1} className="text-t-foot font-nunito-semibold text-happy-label-3">{subLine(t)}</Text>
                  </View>
                </Pressable>
                <Sortable.Handle>
                  <View accessibilityElementsHidden importantForAccessibility="no" className="h-12 w-11 items-center justify-center">
                    <SymbolView name="line.3.horizontal" size={18} tintColor="#a3a3a3" />
                  </View>
                </Sortable.Handle>
              </View>
            );
          }}
        />
      </View>
      <View className="mt-4"><Button label="Add a task" size="lg" onPress={onAdd} /></View>
      {onManageHabits && (
        <Pressable onPress={onManageHabits} accessibilityRole="button" className="mt-2 min-h-11 items-center justify-center active:opacity-60">
          <Text className="text-t-sub font-nunito-bold text-happy-accent dark:text-happy-label">Manage habits</Text>
        </Pressable>
      )}
    </>
  );
}
