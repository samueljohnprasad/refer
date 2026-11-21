// ponytail: matches .agents/exercises.html's `.next` — one exercise you have not tried, one pill.
// Navigation reuses CircularRevealWrapper like every other exercise card.
import React from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/src/components/ui/Text';
import { CircularRevealWrapper } from '@/src/components/CircularRevealWrapper';
import { ExerciseArt } from '@/src/domains/exercises/ui/presentation/components/ExerciseArt';
import { buildExerciseRoute, getCategoryBadgeTheme } from '@/src/screens/ExercisesScreen/exerciseScreenUtils';
import type { ExerciseConfig } from '@/src/types/exerciseFlow';

export function PracticeNextCard({ exercise }: { exercise: ExerciseConfig<any> }): React.JSX.Element {
  const theme = getCategoryBadgeTheme(exercise.category);
  return (
    <CircularRevealWrapper href={buildExerciseRoute(exercise.type)} color={theme.bg}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Not tried yet: ${exercise.title}. Try it`}
        className="flex-row items-center gap-3 p-3 rounded-2xl bg-happy-surface border border-happy-sep"
      >
        <View className="w-12 h-12 rounded-xl overflow-hidden" style={{ backgroundColor: theme.bg }}>
          <ExerciseArt type={exercise.type} />
        </View>
        <View className="flex-1 min-w-0">
          <Text style={{ fontFamily: 'NunitoBold', fontSize: 13, color: '#44633f', fontWeight: '700' }}>
            Not tried yet
          </Text>
          <Text
            style={{ fontFamily: 'NunitoBold', fontSize: 17, lineHeight: 21, color: '#142414', fontWeight: '700', marginTop: 2 }}
            numberOfLines={1}
          >
            {exercise.title}
          </Text>
          <Text style={{ fontFamily: 'NunitoMedium', fontSize: 13, color: '#4b4b4b', marginTop: 2 }}>
            {exercise.duration}
          </Text>
        </View>
        <View className="min-h-[44px] px-5 justify-center items-center rounded-full bg-happy-ink">
          <Text style={{ fontFamily: 'NunitoBold', fontSize: 13, color: '#ffffff', fontWeight: '700' }}>
            Try it
          </Text>
        </View>
      </Pressable>
    </CircularRevealWrapper>
  );
}
