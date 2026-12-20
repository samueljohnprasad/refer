// Buy/sell confirmation sheets (AC9/AC11, reused verbatim for Coats and Den options, AC7/AC10/AC13): both close
// the same way (onClose); the caller resolves whatever is selected (an Item, Coat or Den option) to one small
// `target` shape, so this file stays ignorant of which catalog it's confirming for.
import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Button } from '@/src/components/ui/Button';

export interface BuySellTarget {
  name: string;
  /** buy price; ignored in the sell sheet */
  price: number;
  /** half of list price, rounded down; ignored in the buy sheet */
  sellAmount: number;
}

export interface BuySellSheetsProps {
  sheet: 'buy' | 'sell' | null;
  target: BuySellTarget | null;
  bamboo: number;
  confirming: boolean;
  onClose: () => void;
  onConfirmBuy: () => void;
  onConfirmSell: () => void;
}

export function BuySellSheets({
  sheet, target, bamboo, confirming, onClose, onConfirmBuy, onConfirmSell,
}: BuySellSheetsProps): React.JSX.Element {
  return (
    <>
      <Modal visible={sheet === 'buy' && !!target} transparent animationType="slide" onRequestClose={onClose}>
        <Pressable accessible={false} className="flex-1 justify-end bg-black/40" onPress={onClose}>
          <Pressable accessible={false} className="bg-happy-bg rounded-t-3xl p-5 pb-8">
            {target && (() => {
              const afford = bamboo >= target.price;
              return (
                <>
                  <Text accessibilityRole="header" className="text-t-h font-nunito-extrabold text-happy-label">Buy {target.name}?</Text>
                  <Text className="font-body text-t-sub text-happy-label-2 mt-2 mb-4">
                    {afford ? `${target.price} Bamboo. You'll have ${bamboo - target.price} left.` : `${target.price} Bamboo · you have ${bamboo}`}
                  </Text>
                  <Button label={`Buy ${target.price}`} size="lg" disabled={!afford || confirming} onPress={onConfirmBuy} />
                  <View className="mt-2">
                    <Button label="Not now" variant="ghost" size="md" onPress={onClose} />
                  </View>
                </>
              );
            })()}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={sheet === 'sell' && !!target} transparent animationType="slide" onRequestClose={onClose}>
        <Pressable accessible={false} className="flex-1 justify-end bg-black/40" onPress={onClose}>
          <Pressable accessible={false} className="bg-happy-bg rounded-t-3xl p-5 pb-8">
            {target && (
              <>
                <Text accessibilityRole="header" className="text-t-h font-nunito-extrabold text-happy-label">Sell {target.name}?</Text>
                <Text className="font-body text-t-sub text-happy-label-2 mt-2 mb-4">
                  You get {target.sellAmount} Bamboo back. You can buy it again any time.
                </Text>
                <Button label={`Sell for ${target.sellAmount}`} size="lg" disabled={confirming} onPress={onConfirmSell} />
                <View className="mt-2">
                  <Button label="Keep it" variant="ghost" size="md" onPress={onClose} />
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
