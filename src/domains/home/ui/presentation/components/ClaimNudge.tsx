// "Keep it safe": the guest's nudge to sign in when there is no reflection card to hang it on (home.html `.claim`).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/src/components/ui/Button';

export function ClaimNudge({ onLater, onSave }: { onLater: () => void; onSave: () => void }): React.JSX.Element {
  return (
    <View className="mt-8 flex-row items-center justify-between rounded-[20px] border border-happy-sep bg-happy-surface p-4">
      <View className="flex-1 pr-3">
        <Text className="text-t-sub font-nunito-bold text-happy-label">Keep it safe</Text>
        <Text className="font-body mt-0.5 text-t-foot text-happy-label-3">Sign in so your reflections survive a new phone.</Text>
      </View>
      <View className="flex-row items-center gap-2">
        <Pressable hitSlop={8} onPress={onLater} className="min-h-11 justify-center px-2">
          <Text className="text-t-foot font-nunito-medium text-happy-label-3">Later</Text>
        </Pressable>
        <Button label="Save" size="sm" fullWidth={false} width={76} height={36} onPress={onSave} />
      </View>
    </View>
  );
}
