// The one subscriber to momentBus, mounted in RootLayoutNav. Moments play one at a time inside a single full-screen
// Modal (swapping content, not modals, so iOS never presents while a dismiss is still animating). Toasts stack as
// Finch's dark pills, up to three, each fading after 2.2 s.
import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Modal, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { subscribeMoments, subscribeToasts, type QueuedMoment, type Toast } from '@/src/lib/momentBus';
import { MomentScreen } from './MomentScreens';

const TOAST_MS = 2200;

export function MomentHost(): React.JSX.Element {
  const [queue, setQueue] = useState<QueuedMoment[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => subscribeMoments((m) => setQueue((q) => [...q, m])), []);

  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const off = subscribeToasts((t) => {
      setToasts((ts) => [...ts, t].slice(-3));
      AccessibilityInfo.announceForAccessibility(t.text);
      timers.add(setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== t.id)), TOAST_MS));
    });
    return () => { off(); timers.forEach(clearTimeout); };
  }, []);

  const current = queue[0];
  return (
    <>
      <Modal visible={!!current} animationType="fade" onRequestClose={() => setQueue((q) => q.slice(1))}>
        {current && (
          <Animated.View key={current.id} entering={FadeIn.duration(220)} className="flex-1">
            <MomentScreen moment={current} onDone={() => setQueue((q) => q.slice(1))} />
          </Animated.View>
        )}
      </Modal>
      <View pointerEvents="none" className="absolute self-center bottom-28 items-center gap-2">
        {toasts.map((t) => (
          <Animated.View
            key={t.id}
            entering={FadeInDown.springify().damping(14)}
            exiting={FadeOut.duration(200)}
            layout={LinearTransition}
            className="rounded-pill bg-happy-label px-4 py-2.5"
            style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.18)' }}
          >
            <Text className="font-nunito-bold text-t-sub text-white">{t.text}</Text>
          </Animated.View>
        ))}
      </View>
    </>
  );
}
