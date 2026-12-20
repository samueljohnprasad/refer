// A native SwiftUI sheet (detents, grabber, swipe to close) around RN content, for the Home Today sheets.
// iOS only. Grouped grey background so white cards read as BitePal-style groups; a big left title as list sheets use.
import React, { useEffect, useRef } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet, Group, Host, RNHostView } from '@expo/ui/swift-ui';
import { presentationBackground, presentationDetents, presentationDragIndicator } from '@expo/ui/swift-ui/modifiers';
import { CloseIcon } from './homeIcons';

// --color-happy-surface-2, light and dark (global.css)
const GROUPED = { light: '#f7f7f7', dark: '#142414' } as const;

export interface NativeSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** fires once the sheet has fully dismissed: navigate here, not alongside the close */
  onDismiss?: () => void;
  /** content swaps without closing; a new key scrolls back to the top */
  resetKey?: string;
  children: React.ReactNode;
}

export function NativeSheet({ visible, title, onClose, onDismiss, resetKey, children }: NativeSheetProps): React.JSX.Element {
  const { bottom } = useSafeAreaInsets();
  const bg = GROUPED[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const scroller = useRef<ScrollViewInstance>(null);
  useEffect(() => { scroller.current?.scrollTo({ y: 0, animated: false }); }, [resetKey]);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Host>
        <BottomSheet isPresented={visible} onIsPresentedChange={(p) => { if (!p) onClose(); }} onDismiss={onDismiss}>
          <Group modifiers={[presentationDetents(['medium', 'large']), presentationDragIndicator('visible'), presentationBackground(bg)]}>
            <RNHostView>
              {/* the sheet mounts outside the app's gesture root, so drag-to-reorder needs its own */}
              <GestureHandlerRootView style={{ flex: 1, backgroundColor: bg }}>
                <ScrollView ref={scroller} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
                  <View style={{ paddingTop: 28, paddingHorizontal: 16, paddingBottom: 24 + bottom }}>
                    <Text accessibilityRole="header" className="pr-12 font-display text-[28px] text-happy-label" style={{ lineHeight: 34, letterSpacing: -0.3 }}>
                      {title}
                    </Text>
                    {children}
                  </View>
                </ScrollView>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  onPress={onClose}
                  className="absolute right-4 top-6 h-10 w-10 items-center justify-center rounded-full bg-happy-surface"
                >
                  <CloseIcon />
                </Pressable>
              </GestureHandlerRootView>
            </RNHostView>
          </Group>
        </BottomSheet>
      </Host>
    </View>
  );
}
