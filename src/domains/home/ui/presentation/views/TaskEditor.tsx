// home.html `SHEETS.edit`, laid out as BitePal's form sheets: white cards on the sheet's grey, the selected repeat chip
// outlined in accent, a − n + stepper card, and a settings-style reminder row (switch, then a native compact time pill).
// The kind is fixed by what was picked, so there is no icon or "counts when" choice; an exercise's name is read-only.
import React, { useRef, useState } from 'react';
import { Pressable, Switch, Text, TextInput, type TextInputInstance, View } from 'react-native';
import { DatePicker, Host } from '@expo/ui/swift-ui';
import { datePickerStyle } from '@expo/ui/swift-ui/modifiers';
import { Button } from '@/src/components/ui/Button';
import { REPEAT, type Repeat, type TodayTask } from '../../../data/todayTasks';
import { Card, Fine } from './TodaySheetParts';

const pad = (n: number): string => String(n).padStart(2, '0');
const REPEATS = Object.keys(REPEAT) as Repeat[];
const ACCENT = '#44633f';
const DEFAULT_REMIND = '20:00';

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      hitSlop={{ top: 2, bottom: 2 }}
      className={`min-h-10 items-center justify-center rounded-pill border px-3.5 ${on ? 'border-happy-accent bg-happy-tint' : 'border-happy-sep bg-happy-surface'}`}
    >
      <Text className={`text-t-sub font-nunito-bold ${on ? 'text-happy-accent dark:text-happy-label' : 'text-happy-label-2'}`}>{label}</Text>
    </Pressable>
  );
}

function Step({ label, glyph, disabled, onPress }: { label: string; glyph: string; disabled: boolean; onPress: () => void }): React.JSX.Element {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full bg-happy-surface-2"
      style={{ opacity: disabled ? 0.35 : 1 }}
    >
      <Text className="text-[22px] font-nunito-extrabold text-happy-label">{glyph}</Text>
    </Pressable>
  );
}

const Row = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <View className="min-h-14 flex-row items-center justify-between px-4 py-2">{children}</View>
);
const RowLabel = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <Text className="text-t-body font-nunito-bold text-happy-label">{children}</Text>
);

export interface TaskEditorProps {
  draft: TodayTask;
  isNew: boolean;
  onSave: (t: TodayTask) => void;
  onTogglePause: (t: TodayTask) => void;
  onDelete: (t: TodayTask) => void;
}

export function TaskEditor({ draft, isNew, onSave, onTogglePause, onDelete }: TaskEditorProps): React.JSX.Element {
  const [t, setT] = useState(draft);
  const [armed, setArmed] = useState(false);
  const input = useRef<TextInputInstance>(null);
  const set = <K extends keyof TodayTask>(key: K, value: TodayTask[K]): void => setT((x) => ({ ...x, [key]: value }));
  const save = (): void => {
    const title = t.title.trim();
    if (!title) { input.current?.focus(); return; }
    onSave({ ...t, title });
  };
  const [h, m] = (t.remind ?? DEFAULT_REMIND).split(':').map(Number);
  const at = new Date();
  at.setHours(h, m, 0, 0);
  const isExercise = t.kind === 'exercise';
  return (
    <>
      <Card label="Name">
        <TextInput
          ref={input}
          value={t.title}
          onChangeText={(v) => set('title', v)}
          accessibilityLabel="Name"
          maxLength={40}
          autoCorrect={false}
          editable={!isExercise}
          className={`min-h-12 px-4 pb-3 pt-1 text-t-lead font-nunito-bold text-happy-label${isExercise ? ' opacity-60' : ''}`}
        />
      </Card>
      <Card label="How often">
        <View className="flex-row flex-wrap gap-2 px-4 pb-4 pt-2">
          {REPEATS.map((r) => <Chip key={r} label={REPEAT[r]} on={t.repeat === r} onPress={() => set('repeat', r)} />)}
        </View>
      </Card>
      {isExercise ? null : (
        <Card label="Times a day">
          <View className="flex-row items-center justify-between px-4 pb-4 pt-2">
            <Step label="Fewer" glyph="−" disabled={t.times <= 1} onPress={() => set('times', Math.max(1, t.times - 1))} />
            <Text accessibilityLiveRegion="polite" className="font-display text-[34px] text-happy-label">{t.times}</Text>
            <Step label="More" glyph="+" disabled={t.times >= 5} onPress={() => set('times', Math.min(5, t.times + 1))} />
          </View>
        </Card>
      )}
      <Card inset={16}>
        <Row>
          <RowLabel>Reminder</RowLabel>
          <Switch
            accessibilityLabel="Reminder"
            value={!!t.remind}
            onValueChange={(on) => set('remind', on ? DEFAULT_REMIND : undefined)}
            trackColor={{ true: ACCENT }}
          />
        </Row>
        {t.remind ? (
          <Row>
            <RowLabel>Time</RowLabel>
            <Host matchContents>
              <DatePicker
                displayedComponents={['hourAndMinute']}
                selection={at}
                onDateChange={(d) => set('remind', `${pad(d.getHours())}:${pad(d.getMinutes())}`)}
                modifiers={[datePickerStyle('compact')]}
              />
            </Host>
          </Row>
        ) : null}
      </Card>
      <View className="mt-5"><Button label={isNew ? 'Add to today' : 'Save'} size="lg" onPress={save} /></View>
      {isNew ? null : (
        <Card inset={16}>
          <Pressable accessibilityRole="button" onPress={() => onTogglePause(t)} className="min-h-14 justify-center px-4 active:opacity-60">
            <Text className="text-t-body font-nunito-bold text-happy-label">{t.paused ? 'Resume' : 'Pause for now'}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => { if (!armed) { setArmed(true); return; } onDelete(t); }}
            className="min-h-14 justify-center px-4 active:opacity-60"
          >
            <Text className="text-t-body font-nunito-bold text-happy-danger-ink">{armed ? 'Tap again to delete' : 'Delete task'}</Text>
          </Pressable>
        </Card>
      )}
      <Fine>Changing or deleting a task never takes back anything Happi earned.</Fine>
    </>
  );
}
