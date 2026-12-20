// ponytail: exact .mine section matching .agents/home.html's #day0 — most-recent reflection card + the
// conditional claim-account nudge (guest, not signed in, not deferred).
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { Button } from '@/src/components/ui/Button';
import { HAPPY_COLORS } from '@/lib/tokens';
import { LIFT_SHADOW } from '@/src/components/ui/happy-home/homeColors';
import type { ReflectionData } from '@/src/domains/onboarding/domain/types';
import { useTranslation } from 'react-i18next';
import { TRAP_LABEL_KEYS, fromTrapType } from '@/src/domains/exercises/domain/trap';

const CARD = { ...LIFT_SHADOW, borderCurve: 'continuous' } as const;

export interface ReflectionsSectionProps {
  mostRecent: ReflectionData;
  count: number;
  isPersonal: boolean;
  showClaimNudge: boolean;
  onLater: () => void;
  onSave: () => void;
}

export function ReflectionsSection({
  mostRecent, count, isPersonal, showClaimNudge, onLater, onSave,
}: ReflectionsSectionProps): React.JSX.Element {
  const at = new Date(mostRecent.at ?? Date.now()).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  const { t } = useTranslation('exercises');
  const choice = fromTrapType(mostRecent.trap);
  const trapLabel = choice ? t(TRAP_LABEL_KEYS[choice]) : undefined;

  return (
    <View className="mt-14">
      <View className="flex-row items-baseline justify-between mb-3">
        <Text className="text-t-lead font-nunito-extrabold tracking-tight text-happy-label">
          {isPersonal ? 'Your reflections' : 'Your practice'}
        </Text>
        <Text className="text-t-foot font-nunito-semibold text-happy-label-3">{count} kept</Text>
      </View>

      <View className="p-5 rounded-[28px] bg-happy-surface" style={CARD}>
        {trapLabel && (
          <View className="self-start px-2.5 py-0.5 rounded-pill bg-happy-tint mb-2">
            <Text className="text-t-cap font-nunito-bold text-happy-accent">{trapLabel}</Text>
          </View>
        )}
        <Text className="font-body text-t-sub text-happy-label-3">“{mostRecent.thought}”</Text>
        <View className="w-8 h-8 my-2.5 items-center justify-center rounded-full bg-happy-tint">
          <SymbolView name="arrow.down" size={13} tintColor={HAPPY_COLORS.accent} weight="bold" />
        </View>
        <Text className="font-display text-t-lead font-bold leading-snug tracking-tight text-happy-label">
          {mostRecent.fair}
        </Text>
        <View className="flex-row items-center gap-1.5 mt-4">
          <SymbolView name="clock" size={12} tintColor={HAPPY_COLORS.label3} weight="semibold" />
          <Text className="text-t-foot font-nunito-semibold text-happy-label-3">Today, {at}</Text>
        </View>
      </View>

      {count > 1 && (
        <Text className="font-body text-t-foot text-happy-label-3 mt-2 ml-1">
          +{count - 1} earlier reflection{count > 2 ? 's' : ''}
        </Text>
      )}

      {showClaimNudge && (
        <View className="flex-row items-center gap-3 mt-3 p-3 pl-3.5 rounded-[22px] bg-happy-tint" style={{ borderCurve: 'continuous' }}>
          <View className="h-10 w-10 items-center justify-center rounded-[12px] bg-happy-surface" style={{ borderCurve: 'continuous' }}>
            <SymbolView name="icloud.fill" size={18} tintColor={HAPPY_COLORS.accent} />
          </View>
          <View className="flex-1">
            <Text className="text-t-sub font-nunito-bold text-happy-label">Keep it safe</Text>
            <Text className="font-body text-t-foot text-happy-label-3">
              Sign in so {count > 1 ? 'they survive' : 'it survives'} a new phone.
            </Text>
          </View>
          <Pressable onPress={onLater} accessibilityRole="button" className="min-h-11 px-1 justify-center active:opacity-60">
            <Text className="text-t-foot font-nunito-semibold text-happy-label-3">Later</Text>
          </Pressable>
          <Button label="Save" size="sm" fullWidth={false} width={76} height={36} onPress={onSave} />
        </View>
      )}
    </View>
  );
}
