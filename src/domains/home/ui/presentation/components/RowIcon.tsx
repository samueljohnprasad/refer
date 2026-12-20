// One icon for any Today row: a built-in art, an exercise's registry symbol in its category colour, or a habit's icon.
import React from 'react';
import { ExerciseIcon } from '@/src/components/exercise/ExerciseIcon';
import { getExerciseConfig } from '@/src/data/exerciseRegistry';
import type { ExerciseCategory } from '@/src/types/exerciseFlow';
import { HabitIcon } from '@/src/utils/habitIconMapper';
import type { RowIcon } from '../../../data/todayTasks';
import { TodayArt } from './TodayArt';

const CATEGORY_TINT: Record<ExerciseCategory, string> = {
  cbt_core: '#44633f',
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
