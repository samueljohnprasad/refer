// home.html's one `.sheet`: scrim, rise, title and X close, shared by every Home sheet (Help, Check-in, Calm, Today
// editing, Trail map, Bamboo ledger). The X lives inside the scrolling content, as in the prototype.
import React, { useEffect, useRef } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, type ScrollViewInstance, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { HOME_COLORS } from './homeColors';
import { CloseIcon } from './homeIcons';

const RISE = Easing.bezier(0.32, 0.72, 0, 1); // --ease

export interface HomeSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** fires once the sheet has finished closing (iOS): navigate here, not alongside the close, or the push races the dismissal */
  onDismiss?: () => void;
  /** `.sheet.tall`: 94 percent of the screen instead of 82 */
  tall?: boolean;
  /** scrolls the sheet to this offset when it opens (the Trail map opens at its current stop) */
  scrollY?: number | null;
  /** a sheet whose content swaps without closing passes a key for it; a new key scrolls back to the top (the prototype's openSheet focuses the X) */
  resetKey?: string;
  children: React.ReactNode;
}

export function HomeSheet({ visible, title, onClose, onDismiss, tall = false, scrollY = null, resetKey, children }: HomeSheetProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const { bottom } = useSafeAreaInsets();
  const scroller = useRef<ScrollViewInstance>(null);
  const placed = useRef(false);
  // scroll once per opening, as soon as there is both a position and laid-out content
  const place = (): void => {
    if (!visible || scrollY == null || placed.current) return;
    placed.current = true;
    scroller.current?.scrollTo({ y: scrollY, animated: false });
  };
  useEffect(() => { if (!visible) placed.current = false; }, [visible]);
  useEffect(place, [visible, scrollY]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (resetKey !== undefined) scroller.current?.scrollTo({ y: 0, animated: false }); }, [resetKey]);
  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose} onDismiss={onDismiss}>
      <KeyboardAvoidingView behavior="padding" className="flex-1 justify-end">
        <Animated.View
          entering={reduced ? undefined : FadeIn.duration(200)}
          className="absolute inset-0"
          style={{ backgroundColor: HOME_COLORS.scrim }}
        >
          <Pressable accessibilityRole="button" accessibilityLabel="Close" className="flex-1" onPress={onClose} />
        </Animated.View>
        <Animated.View
          entering={reduced ? undefined : SlideInDown.duration(300).easing(RISE)}
          accessibilityViewIsModal
          className="overflow-hidden rounded-t-3xl bg-happy-bg"
          style={{ maxHeight: tall ? '94%' : '82%' }}
        >
          <ScrollView ref={scroller} onContentSizeChange={place} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" bounces={false}>
            <View style={{ paddingTop: 24, paddingHorizontal: 16, paddingBottom: 24 + bottom }}>
              <Text accessibilityRole="header" className="pr-11 font-display text-t-h text-happy-label" style={{ lineHeight: 28, letterSpacing: -0.24 }}>
                {title}
              </Text>
              {children}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              className="absolute right-3 top-3 h-11 w-11 items-center justify-center rounded-full bg-happy-surface-2"
            >
              <CloseIcon />
            </Pressable>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
