// ponytail: header (back, three stage segments, Get help, close), footer and toast — the wizard's frame.
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { Easing, FadeInDown, FadeOut, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Button } from '@/src/components/ui/Button';
import { APP_FONT_FAMILIES } from '@/src/theme/typography';
import { LineIcon } from './LineIcon';

// the prototype's `--ease`: cubic-bezier(.32,.72,0,1); `--dur` is 280ms. Reduce Motion stays on reanimated's default.
export const EXERCISE_EASE = Easing.bezier(0.32, 0.72, 0, 1);

// `.bar i` transitions its width.
function Segment({ pct }: { pct: number }): React.JSX.Element {
  const w = useSharedValue(pct);
  React.useEffect(() => { w.value = withTiming(pct, { duration: 280, easing: EXERCISE_EASE }); }, [pct, w]);
  const fill = useAnimatedStyle(() => ({ width: `${w.value}%` }));
  return (
    <View className="h-2 flex-1 overflow-hidden rounded-pill bg-happy-sep">
      <Animated.View className="h-full rounded-pill bg-happy-ink" style={fill} />
    </View>
  );
}

// the prototype keeps 16 under the footer; on a phone the button sits 7pt clear of the home indicator instead of a full 34pt inset above it
export const footerBottomPad = (bottom: number): number => Math.max(bottom - 14, 16);

export interface ExerciseHeaderProps {
  progress: readonly number[];
  progressText: string;
  canGoBack: boolean;
  onBack: () => void;
  /** Thought Reframing's header has no help button */
  onHelp?: () => void;
  onClose: () => void;
}

export function ExerciseHeader({ progress, progressText, canGoBack, onBack, onHelp, onClose }: ExerciseHeaderProps): React.JSX.Element {
  const { top } = useSafeAreaInsets();
  return (
    // the prototype keeps 8 above the bar; here it tucks up beside the Dynamic Island, its icons ending ~6pt clear of the clock row
    <View className="flex-row items-center gap-3 px-3" style={{ paddingTop: top > 24 ? top - 24 : top }}>
      <Pressable onPress={onBack} disabled={!canGoBack} accessibilityRole="button" accessibilityLabel="Back" style={{ opacity: canGoBack ? 1 : 0 }} className="h-11 w-11 items-center justify-center rounded-pill active:scale-[0.92]">
        <LineIcon name="back" size={24} color="#142414" />
      </Pressable>
      <View className="flex-1 flex-row gap-1.5" accessibilityRole="progressbar" accessibilityLabel="Progress" accessibilityValue={{ text: progressText }}>
        {progress.map((pct, i) => <Segment key={i} pct={pct} />)}
      </View>
      {onHelp ? (
        <Pressable onPress={onHelp} accessibilityRole="button" className="min-h-11 justify-center px-2">
          <Text className="text-t-foot font-nunito-semibold text-happy-label-2">Get help</Text>
        </Pressable>
      ) : null}
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Exit exercise" className="h-11 w-11 items-center justify-center rounded-pill active:scale-[0.92]">
        <LineIcon name="close" size={24} color="#142414" />
      </Pressable>
    </View>
  );
}

export interface ExerciseFooterProps {
  nextLabel: string;
  nextEnabled: boolean;
  onNext: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** `.btn` text is 18px; its weight is 700 in the catcher prototype and 800 in the reframing one */
  heavyLabel?: boolean;
}

// The primary action is the app's tactile `Button`. The ghost button (`.btn.ghost`) has no rim, so it only moves.
export function ExerciseFooter({ nextLabel, nextEnabled, onNext, secondaryLabel, onSecondary, heavyLabel }: ExerciseFooterProps): React.JSX.Element {
  const { bottom } = useSafeAreaInsets();
  return (
    <View className="flex-row items-start gap-3 px-4 pt-3" style={{ paddingBottom: footerBottomPad(bottom) }}>
      {secondaryLabel ? (
        <Pressable onPress={onSecondary} accessibilityRole="button" className="h-14 items-center justify-center rounded-pill bg-happy-surface-2 px-6 active:translate-y-0.5">
          <Text className={`text-lg text-happy-label ${heavyLabel ? 'font-nunito-extrabold' : 'font-nunito-bold'}`}>{secondaryLabel}</Text>
        </Pressable>
      ) : null}
      <Button
        label={nextLabel}
        onPress={onNext}
        disabled={!nextEnabled}
        size="lg"
        className="flex-1"
        labelStyle={{ fontFamily: heavyLabel ? APP_FONT_FAMILIES.extraBold : APP_FONT_FAMILIES.bold, fontSize: 18, letterSpacing: 0 }}
      />
    </View>
  );
}

// `#toast`: bottom 48 + 32 + safe-area, padding 12/24, 16px side margins. The wrapper stays mounted so the card can fade out.
export function Toast({ message }: { message: string | null }): React.JSX.Element {
  const { bottom } = useSafeAreaInsets();
  return (
    <View pointerEvents="none" className="absolute inset-x-4 items-center" style={{ bottom: 80 + bottom }} accessibilityLiveRegion="polite">
      {message ? (
        <Animated.View
          key={message}
          entering={FadeInDown.duration(280).easing(EXERCISE_EASE).withInitialValues({ opacity: 0, transform: [{ translateY: 16 }] })}
          exiting={FadeOut.duration(280)}
          className="rounded-pill bg-happy-label px-6 py-3"
        >
          <Text className="text-center text-t-body font-nunito-bold leading-[24.65px] text-white">{message}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}
