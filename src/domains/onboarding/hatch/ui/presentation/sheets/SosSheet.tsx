// ponytail: prototype SOS sheet (#sheet + #scrim, openSOS/closeSheet): plain, no Happi, closing returns to the same screen and
// never advances the flow. Scrim fades .2 s; the sheet rises .4 s --ease and drops .2 s --open. It stays mounted while it leaves
// (Reanimated `exiting`), so `visible` can flip at once. Reduced motion = a .2 s fade in, instant out. Like the prototype, opening moves
// accessibility focus to the close button, the screen behind is hidden from assistive tech, and no row buzzes.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Linking, Pressable, ScrollView, StyleSheet, Text, View, type HostInstance } from 'react-native';
import Animated, { FadeIn, FadeOut, ReduceMotion, withTiming, type EntryAnimationsValues, type ExitAnimationsValues } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { ART, SV, X } from '../art/icons';
import { HatchButton } from '../primitives/HatchButton';
import { PressScale } from '../primitives/PressScale';
import { SvgIcon } from '../primitives/SvgIcon';
import { EASE, OPEN } from '../theme/motion';

const PHONE = SV('<path d="M9 4h4l2 6-3 2a12 12 0 0 0 6 6l2-3 6 2v4a3 3 0 0 1-3 3A20 20 0 0 1 6 7a3 3 0 0 1 3-3Z" fill="#5f7f58"/>');
const GLOBE = SV('<circle cx="16" cy="16" r="11" fill="#7fa7d9"/><path d="M5 16h22M16 5c-4 4-4 18 0 22M16 5c4 4 4 18 0 22" stroke="#fff" stroke-width="2" fill="none"/>');
const GROUND_STEPS = [
  'Name 5 things you can see.', '4 things you can touch.', '3 things you can hear.', '2 things you can smell.', 'Breathe out slowly, once.',
];

// prototype `up` / `down`: translateY(100%) in over .4 s --ease, out over .2 s --open
const slideIn = (v: EntryAnimationsValues) => {
  'worklet';
  return {
    initialValues: { originY: v.targetOriginY + v.windowHeight },
    animations: { originY: withTiming(v.targetOriginY, { duration: 400, easing: EASE }) },
  };
};
const slideOut = (v: ExitAnimationsValues) => {
  'worklet';
  return {
    initialValues: { originY: v.currentOriginY },
    animations: { originY: withTiming(v.currentOriginY + v.windowHeight, { duration: 200, easing: OPEN }) },
  };
};

interface RowProps { icon: string; title: string; sub: string; onPress?: () => void; expanded?: boolean; link?: boolean }

/** `.lines a` / `.ground summary`: 64 high row, icon chip, bold title over a quiet line */
function SheetRow({ icon, title, sub, onPress, expanded, link }: RowProps): React.JSX.Element {
  return (
    <PressScale
      scale={0.98}
      className="min-h-[64px] flex-row items-center gap-3 px-3 py-2 rounded-[18px] bg-happy-surface-2"
      onPress={onPress}
      accessibilityRole={link ? 'link' : 'button'}
      accessibilityLabel={`${title}. ${sub}`}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
    >
      <View className="w-10 h-10 rounded-xl bg-white items-center justify-center"><SvgIcon xml={icon} size={26} /></View>
      <View className="flex-1">
        <Text className="font-body text-t-body font-extrabold text-happy-label">{title}</Text>
        <Text className="font-body text-t-foot font-semibold text-happy-label-2">{sub}</Text>
      </View>
    </PressScale>
  );
}

export interface SosSheetProps { visible: boolean; onClose: () => void }

export function SosSheet({ visible, onClose }: SosSheetProps): React.JSX.Element {
  const { reducedMotion } = useHatchFlow();
  const insets = useSafeAreaInsets();
  const [ground, setGround] = useState(false);
  useEffect(() => { if (visible) setGround(false); }, [visible]); // the prototype rebuilds the sheet each open: grounding starts closed
  const closeRef = useRef<HostInstance>(null);
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => {
      if (closeRef.current) AccessibilityInfo.sendAccessibilityEvent(closeRef.current, 'focus');
    }, 100); // after the sheet has mounted
    return () => clearTimeout(t);
  }, [visible]);

  const motion = useMemo(
    () => reducedMotion
      ? { scrimIn: FadeIn.duration(200).reduceMotion(ReduceMotion.Never), sheetIn: FadeIn.duration(200).reduceMotion(ReduceMotion.Never), scrimOut: undefined, sheetOut: undefined }
      : { scrimIn: FadeIn.duration(200), sheetIn: slideIn, scrimOut: FadeOut.duration(200), sheetOut: slideOut },
    [reducedMotion],
  );

  return (
    <>
      {visible && (
        <Animated.View key="scrim" entering={motion.scrimIn} exiting={motion.scrimOut} className="absolute inset-0 z-[5] bg-[rgba(20,36,20,0.4)]">
          {/* the prototype scrim is click-only: the close button and Back are the assistive routes out */}
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} importantForAccessibility="no" />
        </Animated.View>
      )}
      {visible && (
        <Animated.View
          key="sheet"
          entering={motion.sheetIn}
          exiting={motion.sheetOut}
          accessibilityViewIsModal
          accessibilityLabel="You deserve support right now."
          className="absolute left-0 right-0 bottom-0 z-[6] max-h-[88%] rounded-t-[28px] bg-happy-bg"
        >
          <ScrollView
            contentContainerStyle={{ paddingTop: 24, paddingHorizontal: 16, paddingBottom: 24 + insets.bottom }}
            showsVerticalScrollIndicator={false}
          >
            <View>
              <Text accessibilityRole="header" className="font-body text-t-h font-extrabold text-happy-label pr-11" style={{ lineHeight: 28 }}>
                You deserve support right now.
              </Text>
              <View className="absolute -top-3 -right-1">
                <PressScale
                  pressableRef={closeRef}
                  scale={0.92}
                  className="w-11 h-11 rounded-full bg-happy-surface-2 items-center justify-center"
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                >
                  <SvgIcon xml={X} size={20} color={C.label2} />
                </PressScale>
              </View>
            </View>
            <Text className="font-body text-t-body font-semibold text-happy-label-2 mt-2 mb-4">
              If you might act on thoughts of hurting yourself, call a crisis line or your local emergency number now.
            </Text>
            <View className="gap-2">
              <SheetRow icon={PHONE} title="988 Suicide & Crisis Lifeline" sub="Call or text 988 · US · any time" link onPress={() => { Linking.openURL('tel:988').catch(() => undefined); }} />
              <SheetRow icon={GLOBE} title="Find a helpline" sub="Free, confidential lines in your country" link onPress={() => { Linking.openURL('https://findahelpline.com').catch(() => undefined); }} />
            </View>
            <View className="mt-2">
              <SheetRow icon={ART.leaf} title="Grounding minute" sub="Come back to the room you're in" expanded={ground} onPress={() => setGround((g) => !g)} />
              {ground && (
                <View className="mt-3 mx-2">
                  {GROUND_STEPS.map((step, i) => (
                    <View key={step} className="flex-row">
                      <Text className="font-body w-6 text-t-body font-semibold text-happy-label" style={{ lineHeight: 29 }}>{i + 1}.</Text>
                      <Text className="font-body flex-1 text-t-body font-semibold text-happy-label" style={{ lineHeight: 29 }}>{step}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
            <Text className="font-body text-t-foot font-semibold text-happy-label-3 my-4">Happy isn't an emergency service.</Text>
            <HatchButton label="Back" variant="ghost" haptic={false} onPress={onClose} />
          </ScrollView>
        </Animated.View>
      )}
    </>
  );
}
