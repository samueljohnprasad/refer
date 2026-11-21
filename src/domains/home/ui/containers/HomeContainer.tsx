// ponytail: exact S Home orchestrator matching .agents/home.html — scene/header, mood check-in, CTA,
// "mine" reflections, help/account sheets, paywall-once + app-update wiring (relocated verbatim).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, ScrollView, Text, Pressable, Modal } from 'react-native';
import { Button } from '@/src/components/ui/Button';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, Stack } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import { useRevenueCat } from '@/src/context/RevenueCatProvider';
import { useAppUpdate } from '@/src/hooks/useAppUpdate';
import { UpdateModal } from '@/src/components/modals';
import SignInBottomSheet, { type SignInBottomSheetHandle } from '@/src/components/SignInBottomSheet';
import type { ReflectionData } from '@/src/domains/onboarding/domain/types';
import { ActingPose } from '@/src/domains/onboarding/ui/containers/happiPoses';
import { getMostRecent, WEEKLY_GOAL } from '@/src/domains/home/data/reflectionsStorage';
import { usePracticeCounts } from '@/src/domains/exercises/ui/containers/usePracticeCounts';
import { useHomeScene } from './useHomeScene';
import { HomeSceneHeader } from '../presentation/views/HomeSceneHeader';
import { MoodCheckInView } from '../presentation/views/MoodCheckInView';
import { ReflectionsSection } from '../presentation/views/ReflectionsSection';
import { HelpSheet } from '../presentation/views/HelpSheet';

const WELCOME_SHOWN_KEY = '@happy/home_welcome_shown';
const SIGNUP_LATER_KEY = '@happy/home_signup_later';

export function HomeContainer(): React.JSX.Element {
  const { user, isAnonymous } = useAuth();
  const isGuestOrAnonymous = !user || Boolean(isAnonymous);
  const { presentPaywall } = useRevenueCat();
  const { showUpdateModal, currentVersion, latestVersion, hideModal } = useAppUpdate({ autoCheck: true });
  const signInSheetRef = useRef<SignInBottomSheetHandle>(null);

  const [mostRecent, setMostRecent] = useState<ReflectionData | null>(null);
  const [isFirstHomeVisit, setIsFirstHomeVisit] = useState(false);
  const [showClaimNudge, setShowClaimNudge] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const { data: counts } = usePracticeCounts();
  // ponytail: fallback to local reflection count when offline or guest so ring doesn't vanish
  const lifetimeCount = counts?.lifetime ?? (mostRecent ? 1 : 0);
  const weeklyCount = Math.min(counts?.thisWeek ?? (mostRecent ? 1 : 0), WEEKLY_GOAL);
  const [bubbleOverride, setBubbleOverride] = useState<string | null>(null);
  const [poseOverride, setPoseOverride] = useState<ActingPose | null>(null);

  const handleMoodAnswer = useCallback((say: string, moodPose: ActingPose) => {
    setBubbleOverride(say);
    setPoseOverride(moodPose);
  }, []);

  const refresh = useCallback(async () => {
    const recent = await getMostRecent();
    setMostRecent(recent);

    if (isGuestOrAnonymous) {
      const later = await AsyncStorage.getItem(SIGNUP_LATER_KEY);
      setShowClaimNudge(!later || Number(later) < Date.now());
    } else {
      setShowClaimNudge(false);
    }
  }, [isGuestOrAnonymous]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const checkWelcome = async () => {
      const shown = await AsyncStorage.getItem(WELCOME_SHOWN_KEY);
      if (!shown) {
        setIsFirstHomeVisit(true);
        await AsyncStorage.setItem(WELCOME_SHOWN_KEY, 'true');
      }
    };
    void checkWelcome();
  }, []);

  // ponytail: present the remote RevenueCat paywall once, the first time Home is reached after onboarding —
  // relocated verbatim from the old JournalCalendarScreen.
  useEffect(() => {
    const presentOnceAfterOnboarding = async (): Promise<void> => {
      try {
        const onboardingCompleted = await AsyncStorage.getItem('onboarding_completed');
        if (onboardingCompleted !== 'true') return;
        const alreadyShown = await AsyncStorage.getItem('@happy/paywall_shown_onboarding');
        if (alreadyShown) return;
        await AsyncStorage.setItem('@happy/paywall_shown_onboarding', 'true');
        await presentPaywall('onboarding_complete');
      } catch (e) {
        console.error('Error presenting post-onboarding paywall:', e);
      }
    };
    void presentOnceAfterOnboarding();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const crisisActive = mostRecent?.trap === undefined && false; // ponytail: no crisis signal persisted on ReflectionData today
  const { night, pose, say } = useHomeScene({ mostRecent, isFirstHomeVisit, crisisActive });

  const handleCatchThought = useCallback(() => {
    router.push('/tabs/screens/thought-catcher');
  }, []);

  const handleSettingsPress = useCallback(() => router.push('/tabs/screens/settings'), []);
  const handleCapturePress = useCallback(() => router.push('/tabs/screens/record'), []);

  const handleAccountPress = useCallback(() => router.push('/tabs/screens/account'), []);

  const handleLater = useCallback(() => {
    void AsyncStorage.setItem(SIGNUP_LATER_KEY, String(Date.now() + 7 * 864e5));
    setShowClaimNudge(false);
  }, []);

  const isPersonal = mostRecent?.source === 'personal';
  const joinedLabel = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '';

  return (
    <View className="flex-1 bg-happy-bg">
      <Stack.Screen options={{ headerShown: true, headerTitle: '' }} />
      <Stack.Header
        transparent
        style={{
          backgroundColor: 'transparent',
          color: '#142414',
          shadowColor: 'transparent',
        }}
      />
      <Stack.Toolbar placement="left" tintColor={night ? '#ffffff' : '#44633f'}>
        <Stack.Toolbar.Button
          icon="questionmark.circle"
          accessibilityLabel="Need to talk to someone?"
          tintColor={night ? '#ffffff' : '#44633f'}
          onPress={() => setHelpOpen(true)}
        />
        <Stack.Toolbar.Button
          icon="person.circle"
          accessibilityLabel="Account"
          tintColor={night ? '#ffffff' : '#44633f'}
          onPress={handleAccountPress}
        />
      </Stack.Toolbar>
      <Stack.Toolbar placement="right" tintColor={night ? '#ffffff' : '#44633f'}>
        <Stack.Toolbar.Button
          icon="plus"
          accessibilityLabel="Record a voice entry"
          tintColor={night ? '#ffffff' : '#44633f'}
          onPress={handleCapturePress}
        />
        <Stack.Toolbar.Button
          icon="gearshape"
          accessibilityLabel="Settings"
          tintColor={night ? '#ffffff' : '#44633f'}
          onPress={handleSettingsPress}
        />
      </Stack.Toolbar>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <HomeSceneHeader
          night={night}
          pose={poseOverride ?? pose}
          say={bubbleOverride ?? say}
          lifetimeCount={lifetimeCount}
          weeklyCount={weeklyCount}
        />

        <View className="px-4 -mt-7 pt-8 pb-12 rounded-t-[28px] bg-happy-bg">
          <MoodCheckInView night={night} onAnswer={handleMoodAnswer} />

          <View className="w-full mt-6">
            <Button
              label="Catch a thought · 2 min"
              size="lg"
              fullWidth
              onPress={handleCatchThought}
            />
          </View>

          {mostRecent && (
            <ReflectionsSection
              mostRecent={mostRecent}
              count={lifetimeCount}
              isPersonal={isPersonal}
              showClaimNudge={showClaimNudge}
              onLater={handleLater}
              onSave={() => signInSheetRef.current?.present()}
            />
          )}

          {!mostRecent && isGuestOrAnonymous && showClaimNudge && (
            <View className="mt-8 p-4 rounded-[20px] bg-happy-surface border border-happy-sep flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-t-sub font-bold text-happy-label">Keep it safe</Text>
                <Text className="text-t-foot text-happy-label-3 mt-0.5">
                  Sign in so your reflections survive a new phone.
                </Text>
              </View>
              <View className="flex-row items-center gap-2">
                <Pressable hitSlop={8} onPress={handleLater} className="min-h-11 px-2 justify-center">
                  <Text className="text-t-foot font-medium text-happy-label-3">Later</Text>
                </Pressable>
                <Button
                  label="Save"
                  size="sm"
                  fullWidth={false}
                  width={76}
                  height={36}
                  onPress={() => signInSheetRef.current?.present()}
                />
              </View>
            </View>
          )}

          <Pressable
            onPress={() => setHelpOpen(true)}
            className="flex-row items-center gap-2 min-h-13 mt-12 pt-4 border-t border-happy-sep"
          >
            <Text className="text-t-sub font-semibold text-happy-label-2">Need to talk to someone now?</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal visible={helpOpen} transparent animationType="slide" onRequestClose={() => setHelpOpen(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-happy-bg rounded-t-3xl p-5 pb-8">
            <HelpSheet />
          </View>
        </View>
      </Modal>

      <SignInBottomSheet ref={signInSheetRef} source="home" onSuccess={refresh} />

      <UpdateModal
        isVisible={showUpdateModal}
        onDismiss={hideModal}
        currentVersion={currentVersion}
        latestVersion={latestVersion}
      />
    </View>
  );
}
