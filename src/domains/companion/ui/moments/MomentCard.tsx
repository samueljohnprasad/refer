// The one card every reward moment rises on (reward moments): the Find card's surface and slide, one bold headline,
// the moment's own content, then one full-width CTA and an optional quiet link. The CTA fades in after `ctaDelay` so
// the reward lands first (Finch's progressive reveal); it cannot be tapped until it fades in.
import React from 'react';
import { Pressable, Text } from 'react-native';
import Animated, { Easing, FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/src/components/ui/Button';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

const EASE = Easing.bezier(0.32, 0.72, 0, 1); // --ease

export interface MomentCardProps {
  title: string;
  children?: React.ReactNode;
  cta: string;
  onCta: () => void;
  /** a quiet secondary exit under the CTA */
  link?: { label: string; onPress: () => void };
  /** ms before the CTA fades in; ignored under Reduce Motion */
  ctaDelay?: number;
}

export function MomentCard({ title, children, cta, onCta, link, ctaDelay = 0 }: MomentCardProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const { bottom } = useSafeAreaInsets();
  const delay = reduced ? 0 : ctaDelay;
  return (
    <Animated.View
      entering={reduced ? undefined : SlideInDown.duration(400).easing(EASE)}
      accessibilityRole="summary"
      className="absolute left-4 right-4 rounded-[28px] bg-happy-surface px-4 pb-4 pt-6"
      style={{ bottom: 24 + bottom, boxShadow: '0 12px 40px rgba(0,0,0,0.18)', borderCurve: 'continuous' }}
    >
      <Text accessibilityRole="header" className="text-center font-display text-t-h text-happy-label" style={{ lineHeight: 28 }}>{title}</Text>
      {children}
      <Animated.View entering={delay ? FadeIn.delay(delay).duration(250).easing(EASE) : undefined} className="mt-4">
        <Button label={cta} size="lg" onPress={onCta} />
        {link && (
          <Pressable accessibilityRole="button" onPress={link.onPress} className="mt-1 min-h-11 items-center justify-center">
            <Text className="text-t-sub font-nunito-semibold text-happy-label-2">{link.label}</Text>
          </Pressable>
        )}
      </Animated.View>
    </Animated.View>
  );
}
