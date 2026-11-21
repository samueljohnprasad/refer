// ponytail: exact Saved Keepsake & Inline Reminder View matching .agents/onboarding.html and happy-ui tokens
import React from 'react';
import { View, ScrollView, Text } from 'react-native';
import { Button } from '@/src/components/ui/Button';
import { ReminderPreset } from '../../../domain/enums';
import type { ReflectionData } from '../../../domain/types';
import type { ReminderStatus } from '../../containers/hooks/useReminderSelection';
import { SavedReflectionCard } from '../components/SavedReflectionCard';
import { InlineReminderBanner } from '../components/InlineReminderBanner';

export interface SavedKeepsakeStepViewProps {
  reflection: ReflectionData;
  reminderStatus: ReminderStatus;
  activeReminderTime: string | null;
  onPickPreset: (preset: ReminderPreset) => void;
  onChangeReminderTime: () => void;
  onGoHome: () => void;
}

export function SavedKeepsakeStepView({
  reflection,
  reminderStatus,
  activeReminderTime,
  onPickPreset,
  onChangeReminderTime,
  onGoHome,
}: SavedKeepsakeStepViewProps): React.JSX.Element {
  return (
    <View className="flex-1 justify-between px-4 pb-6">
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <SavedReflectionCard reflection={reflection} />
        <InlineReminderBanner
          status={reminderStatus}
          activeTime={activeReminderTime}
          onPickPreset={onPickPreset}
          onChangeTime={onChangeReminderTime}
        />
      </ScrollView>

      {/* Chunky primary Go to Home button matching prototype */}
      <Button
        label="Go to Home"
        size="lg"
        fullWidth
        onPress={onGoHome}
        className="mt-2"
      />
    </View>
  );
}
