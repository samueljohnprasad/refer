// Home's one primary action, by what resolveHomeAsk names (AD-17): a filled button, or M3's "Catch another one" link.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '@/src/components/ui/Button';
import type { HomeButton } from '@/src/domains/home/domain/resolveHomeAsk';

// `base` is the same catch button until the Low-day follow-up row and the Distressed variant ship
const FILLED = { catch: 'catch', base: 'catch', windDown: 'windDown', continue: 'continue' } as const;

export interface HomePrimaryActionProps {
  button: HomeButton;
  onCatch: () => void;
  onBreathe: () => void;
}

export function HomePrimaryAction({ button, onCatch, onBreathe }: HomePrimaryActionProps): React.JSX.Element {
  const { t } = useTranslation('home');
  if (button === 'none') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('cta.catchAnotherA11y')}
        onPress={onCatch}
        className="mt-8 min-h-11 justify-center"
      >
        <Text className="text-t-body font-nunito-bold text-happy-accent">{t('cta.catchAnother')}</Text>
      </Pressable>
    );
  }
  const key = FILLED[button];
  return (
    <View className="w-full mt-8">
      <Button
        label={t(`cta.${key}`)}
        accessibilityLabel={t(`cta.${key}A11y`)}
        size="lg"
        fullWidth
        onPress={key === 'windDown' ? onBreathe : onCatch}
      />
    </View>
  );
}
