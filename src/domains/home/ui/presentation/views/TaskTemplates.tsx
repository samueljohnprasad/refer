// home.html `SHEETS.add` on real content: the built-in practice rows, every exercise in the registry grouped by category
// (Pro ones locked for free accounts), and a door to create a real habit. Picking a row opens the task editor on a draft.
// BitePal's "Add to meal" list: one white card per group, round art tile, and a round + / ✓ on the right.
import React from 'react';
import { View } from 'react-native';
import { SymbolView, type SFSymbol } from 'expo-symbols';
import { getExercisesGrouped, PRO_EXERCISE_TYPES } from '@/src/data/exerciseRegistry';
import type { ExerciseType } from '@/src/types/exerciseFlow';
import { BUILT_IN, KIND, newDraft, newExerciseDraft, type TodayTask } from '../../../data/todayTasks';
import { RowIconView } from '../components/RowIcon';
import { Card, SheetRow } from './TodaySheetParts';

const GROUPS = getExercisesGrouped();

function Round({ name, on = false }: { name: SFSymbol; on?: boolean }): React.JSX.Element {
  return (
    <View className={`h-8 w-8 items-center justify-center rounded-full ${on ? 'bg-happy-accent' : 'bg-happy-surface-2'}`}>
      <SymbolView name={name} size={13} weight="bold" tintColor={on ? '#ffffff' : '#44633f'} />
    </View>
  );
}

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
      <Card label="Your practice">
        {BUILT_IN.map((k) => (
          <SheetRow key={k} icon={<RowIconView icon={{ kind: 'art', art: KIND[k].art }} />} title={KIND[k].title} sub={KIND[k].area} trailing={<Round name="plus" />} onPress={() => onPick(newDraft(k))} />
        ))}
      </Card>
      {GROUPS.map((g) => (
        <Card key={g.category} label={g.label}>
          {g.exercises.map((e) => {
            const type = e.type;
            const locked = PRO_EXERCISE_TYPES.has(type) && !hasPro;
            const on = chosen.has(type);
            return (
              <SheetRow
                key={type}
                icon={<RowIconView icon={{ kind: 'exercise', type }} />}
                title={e.title}
                sub={on ? 'On your list' : e.duration}
                trailing={<Round name={on ? 'checkmark' : locked ? 'lock.fill' : 'plus'} on={on} />}
                onPress={() => void pickExercise(type)}
              />
            );
          })}
        </Card>
      ))}
      {signedIn && (
        <Card label="Habits">
          <SheetRow icon={<SymbolView name="sparkles" size={18} tintColor="#44633f" />} title="New habit" sub="Your habits show on Today by themselves" trailing={<Round name="plus" />} onPress={onNewHabit} />
        </Card>
      )}
    </>
  );
}
