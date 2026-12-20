// ponytail: exact SHEETS.help matching .agents/home.html — 988 / Crisis Text Line / 911, US-only disclaimer.
import React from 'react';
import { View, Text, Pressable, Linking } from 'react-native';

export function HelpSheet(): React.JSX.Element {
  return (
    <View>
      <Text className="text-t-body font-nunito-medium text-happy-label-2 mt-2 mb-4">
        You do not have to carry this alone. These are free, private and open day and night.
      </Text>

      <View className="overflow-hidden rounded-[20px] bg-happy-surface" style={{ borderCurve: 'continuous' }}>
        <Pressable
          onPress={() => Linking.openURL('tel:988')}
          className="px-4 py-3.5 active:bg-happy-surface-2"
        >
          <Text className="text-t-lead font-nunito-bold text-happy-accent">Call or text 988</Text>
          <Text className="text-t-foot font-nunito-semibold text-happy-label-3">Suicide and Crisis Lifeline</Text>
        </Pressable>
        <Pressable
          onPress={() => Linking.openURL('sms:741741?&body=HOME')}
          className="border-t border-happy-sep px-4 py-3.5 active:bg-happy-surface-2"
        >
          <Text className="text-t-lead font-nunito-bold text-happy-accent">Text HOME to 741741</Text>
          <Text className="text-t-foot font-nunito-semibold text-happy-label-3">Crisis Text Line</Text>
        </Pressable>
        <Pressable
          onPress={() => Linking.openURL('tel:911')}
          className="border-t border-happy-sep px-4 py-3.5 active:bg-happy-surface-2"
        >
          <Text className="text-t-lead font-nunito-bold text-happy-accent">In danger right now? Call 911</Text>
          <Text className="text-t-foot font-nunito-semibold text-happy-label-3">Emergency services</Text>
        </Pressable>
      </View>

      <Text className="font-body text-t-foot text-happy-label-3 mt-3">Numbers shown are for the United States.</Text>
    </View>
  );
}
