// ponytail: the prototype's `#app` shell: egg wash, header (right-aligned pill), scrolling main, footer. Every direct child of main
// rises in turn (Rise) unless it is a SayBubble, which pops by itself. `flush` is H3: no padding, no scroll, children fill main.
// The whole content fades with `flow.leave` during a screen change (prototype `#app.leave`); the sheet/scrim live outside it.
// Keyboard: main scrolls the focused field above the footer (the browser does this for free), and the footer rides the keyboard
// frame by frame via KeyboardStickyView, so its bottom padding (safe area included) never has to change when the keyboard opens.
import React, { Children, isValidElement, useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { HatchPill } from '../primitives/HatchLink';
import { Rise } from '../primitives/Rise';
import { SayBubble } from '../primitives/SayBubble';
import { eggTints } from '../theme/eggTheme';
import { HatchBackground } from './HatchBackground';

const FIELD_GAP = 16; // air kept between a focused field and the footer

export interface HatchScaffoldProps {
  /** header chip: "Need help now?" opens the SOS sheet, "Skip" calls onSkip */
  right?: 'help' | 'skip';
  onSkip?: () => void;
  footer?: React.ReactNode;
  /** H3: children fill main with no padding and no scroll */
  flush?: boolean;
  /** drawn full screen behind header, content and footer (H2's scene); fades out with the screen */
  backdrop?: React.ReactNode;
  /** edge-to-edge scene at the top of main, running up under the status bar: the header floats over it. It leads the
   *  scroll (scrolls away with the keyboard) or, when `flush`, sits above the screen's own layout and sizes itself */
  hero?: React.ReactNode;
  children: React.ReactNode;
}

export function HatchScaffold({ right, onSkip, footer, flush = false, backdrop, hero, children }: HatchScaffoldProps): React.JSX.Element {
  const { state: { egg }, leave, openSos } = useHatchFlow();
  const insets = useSafeAreaInsets();
  const [footerHeight, setFooterHeight] = useState(0);
  const soft = useMemo(() => eggTints(egg.c).soft, [egg.c]);
  const fade = useAnimatedStyle(() => ({ opacity: leave.value }));
  const onFooterLayout = (e: LayoutChangeEvent): void => setFooterHeight(e.nativeEvent.layout.height);

  const blocks = flush
    ? children
    : Children.toArray(children).map((child, i) =>
        isValidElement(child) && child.type === SayBubble ? child : <Rise key={i} n={i}>{child}</Rise>);

  return (
    <View className="flex-1 bg-happy-bg">
      <HatchBackground color={soft} />
      <Animated.View style={[{ flex: 1 }, fade]}>
        {backdrop ? <View pointerEvents="none" style={StyleSheet.absoluteFill}>{backdrop}</View> : null}
        <View
          className="min-h-13 flex-row items-center justify-end gap-2 px-4 z-3"
          style={[{ paddingTop: 8 + insets.top }, hero ? { position: 'absolute', top: 0, left: 0, right: 0 } : null]}
        >
          {right === 'help' && <HatchPill label="Need help now?" onPress={openSos} />}
          {right === 'skip' && <HatchPill label="Skip" quiet haptic onPress={onSkip} />}
        </View>
        {flush ? (
          <View className="flex-1 min-h-0">{hero}{blocks}</View>
        ) : (
          <KeyboardAwareScrollView
            className="flex-1 min-h-0"
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
            bottomOffset={Math.max(0, footerHeight - insets.bottom) + FIELD_GAP}
            showsVerticalScrollIndicator={false}
            alwaysBounceVertical={false}
            keyboardShouldPersistTaps="handled"
          >
            {hero ? <View style={{ marginHorizontal: -16 }}>{hero}</View> : null}
            {blocks}
          </KeyboardAwareScrollView>
        )}
        {footer ? (
          <KeyboardStickyView offset={{ closed: 0, opened: insets.bottom }}>
            <View className="z-[2] px-4 pt-3" style={{ paddingBottom: 16 + insets.bottom }} onLayout={onFooterLayout}>{footer}</View>
          </KeyboardStickyView>
        ) : null}
      </Animated.View>
    </View>
  );
}
