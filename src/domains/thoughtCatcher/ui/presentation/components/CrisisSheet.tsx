// ponytail: the prototype's crisis sheet — never blocks Continue, never discards text (`openHelp`).
import React from 'react';
import { Modal, View, Text, Pressable, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LineIcon } from './LineIcon';

export interface CrisisSheetProps {
  visible: boolean;
  onClose: () => void;
  /** the last button names where you go back to: the catcher's writing, the activation exercise */
  dismissLabel?: string;
}

export function CrisisSheet({ visible, onClose, dismissLabel = 'Keep writing' }: CrisisSheetProps): React.JSX.Element {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/40">
        <View className="rounded-t-3xl bg-happy-bg px-4 pt-6" style={{ paddingBottom: 24 + bottom }}>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" className="absolute right-3 top-3 h-11 w-11 items-center justify-center rounded-full bg-happy-surface-2">
            <LineIcon name="close" size={22} color="#4b4b4b" />
          </Pressable>
          <Text accessibilityRole="header" className="pr-11 text-t-h font-nunito-bold leading-[27.6px] text-happy-label">
            If you’re thinking about hurting yourself, you deserve support now.
          </Text>
          <Text className="mt-2 mb-4 text-t-body font-nunito-medium leading-[24.65px] text-happy-label-2">988 Suicide &amp; Crisis Lifeline · call or text 988</Text>
          <Pressable onPress={() => Linking.openURL('tel:988')} accessibilityRole="button" className="min-h-14 items-center justify-center rounded-pill px-6" style={{ backgroundColor: '#142414', borderBottomWidth: 4, borderBottomColor: '#000' }}>
            <Text className="text-lg font-nunito-bold text-white">Call 988</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL('sms:988')} accessibilityRole="button" className="mt-2 min-h-14 items-center justify-center rounded-pill px-6" style={{ backgroundColor: '#5f7f58', borderBottomWidth: 4, borderBottomColor: '#29452a' }}>
            <Text className="text-lg font-nunito-bold text-white">Text 988</Text>
          </Pressable>
          <Text className="mt-2 mb-4 text-t-body font-nunito-medium leading-[24.65px] text-happy-label-2">In danger right now? Call 911.</Text>
          <Text className="mb-4 text-t-body font-nunito-medium leading-[24.65px] text-happy-label-2">Happy isn’t an emergency service. If you might act on these thoughts, call now.</Text>
          <Pressable onPress={onClose} accessibilityRole="button" className="min-h-14 items-center justify-center rounded-pill bg-happy-surface-2 px-6">
            <Text className="text-lg font-nunito-bold text-happy-label">{dismissLabel}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
