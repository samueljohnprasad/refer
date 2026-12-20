// ponytail: exact S Home orchestrator matching .agents/home.html — scene/header, mood check-in, CTA,
// "mine" reflections, help/account sheets, paywall-once + app-update wiring (relocated verbatim).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, View, ScrollView, type HostInstance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/src/context/AuthContext';
import { useRevenueCat } from '@/src/context/RevenueCatProvider';
import { useAppUpdate } from '@/src/hooks/useAppUpdate';
import { UpdateModal } from '@/src/components/modals';
import SignInBottomSheet, { type SignInBottomSheetHandle } from '@/src/components/SignInBottomSheet';
import type { ReflectionData } from '@/src/domains/onboarding/domain/types';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import type { MoodBand } from '@/src/domains/exercises/domain/mood';
import { buildExerciseRoute } from '@/src/screens/ExercisesScreen/exerciseScreenUtils';
import { getMostRecent } from '@/src/domains/home/data/reflectionsStorage';
import { usePracticeCounts } from '@/src/domains/exercises/ui/containers/usePracticeCounts';
import { useTone } from '@/src/domains/exercises/ui/containers/useTone';
import { toneChanged } from '@/src/domains/exercises/data/loggingEvents';
import { BambooEntry, DenHero, useCompanionSnapshot, useTimeSlot } from '@/src/domains/companion';
import { showMoment } from '@/src/lib/momentBus';
import { recordVisit } from '../../data/dailyVisit';
import { useQuests } from '../../data/useQuests';
import { CompanionDeck } from './CompanionDeck';
import { useHomeAsk } from './useHomeAsk';
import { HomeHeaderBar } from '../presentation/views/HomeHeaderBar';
import { ClaimNudge } from '../presentation/components/ClaimNudge';
import { HangerButton } from '../presentation/components/HangerButton';
import { HomePrimaryAction } from '../presentation/components/HomePrimaryAction';
import { QuestsButton } from '../presentation/components/QuestsButton';
import { ToneCard } from '../presentation/components/ToneCard';
import { ReflectionsSection } from '../presentation/views/ReflectionsSection';

const SIGNUP_LATER_KEY = '@happy/home_signup_later';

export function HomeContainer(): React.JSX.Element {
  const { user, isAnonymous } = useAuth();
  const isGuestOrAnonymous = !user || Boolean(isAnonymous);
  const { presentPaywall } = useRevenueCat();
  const { showUpdateModal, currentVersion, latestVersion, hideModal } = useAppUpdate({ autoCheck: true });
  const signInSheetRef = useRef<SignInBottomSheetHandle>(null);
  const bambooRef = useRef<HostInstance>(null);

  const [mostRecent, setMostRecent] = useState<ReflectionData | null>(null);
  const [showClaimNudge, setShowClaimNudge] = useState(false);
  const { data: counts } = usePracticeCounts();
  // ponytail: fallback to local reflection count when offline or guest so ring doesn't vanish
  const lifetimeCount = counts?.lifetime ?? (mostRecent ? 1 : 0);
  const [poseOverride, setPoseOverride] = useState<ActingPose | null>(null);
  const { ask, askLine, setBandToday, dismissToneCard } = useHomeAsk(lifetimeCount);
  const { tone, setTone } = useTone();
  const { t } = useTranslation('home');
  const say = ask.bubble?.kind === 'ask' ? t(`ask.${ask.bubble.window}.${askLine}`, { context: tone }) : undefined;

  const handleMoodAnswer = useCallback((moodPose: ActingPose, band: MoodBand) => {
    setPoseOverride(moodPose);
    setBandToday(band);
  }, [setBandToday]);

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

  // first open of each local day, and each return to the foreground: Finch's streak screen, then a milestone on
  // day 3/7/14/30. A brand-new install skips it (onboarding and the paywall just played).
  const visiting = useRef(false);
  useEffect(() => {
    const visit = async (): Promise<void> => {
      if (visiting.current) return;
      visiting.current = true;
      const v = await recordVisit().finally(() => { visiting.current = false; });
      if (!v || v.first) return;
      showMoment({ kind: 'streak', count: v.streak, week: v.week, today: v.today, restarted: v.restarted });
      if (v.milestone) showMoment({ kind: 'milestone', count: v.streak });
    };
    void visit();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') void visit(); });
    return () => sub.remove();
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

  const companion = useCompanionSnapshot();
  const slot = useTimeSlot();
  // one clock for both heroes and the toolbar: the Companion's night slot (21:00 to 06:00)
  const night = slot === 'night';


  const handleCatchThought = useCallback(() => {
    router.push('/tabs/screens/thought-catcher');
  }, []);
  const handleBreathe = useCallback(() => router.push(buildExerciseRoute('mindful_breathing_1min') as never), []);

  const handleSettingsPress = useCallback(() => router.push('/tabs/screens/settings'), []);

  const handleAccountPress = useCallback(() => router.push('/tabs/screens/account'), []);
  const handleWardrobePress = useCallback(() => router.push('/tabs/screens/wardrobe'), []);
  const { claimable } = useQuests();
  const handleQuestsPress = useCallback(() => router.push('/tabs/screens/quests'), []);

  const handleLater = useCallback(() => {
    void AsyncStorage.setItem(SIGNUP_LATER_KEY, String(Date.now() + 7 * 864e5));
    setShowClaimNudge(false);
  }, []);

  const isPersonal = mostRecent?.source === 'personal';
  const joinedLabel = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '';

  // the app's own blocks, the same in both heroes: Companion hangs them under the Today card, the legacy hero under the mood card
  const below = (
    <>
      <HomePrimaryAction button={ask.button} onCatch={handleCatchThought} onBreathe={handleBreathe} />
      {ask.toneCard && (
        <ToneCard
          current={tone}
          onPick={(picked) => { setTone(picked); toneChanged(picked); dismissToneCard(); }}
          onKeep={dismissToneCard}
        />
      )}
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
        <ClaimNudge onLater={handleLater} onSave={() => signInSheetRef.current?.present()} />
      )}
    </>
  );

  return (
    <View className="flex-1 bg-happy-bg">
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-6">
        <DenHero
          snapshot={companion.snapshot}
          slot={slot}
          say={say}
          poseOverride={poseOverride}
          happiMounted={companion.settled}
        />
        <HomeHeaderBar
          night={night} onAccount={handleAccountPress} onSettings={handleSettingsPress}
          leading={companion.snapshot && <View ref={bambooRef} collapsable={false}><BambooEntry bamboo={companion.snapshot.bamboo} /></View>}
        >
          <QuestsButton night={night} claimable={claimable} onPress={handleQuestsPress} />
          <HangerButton night={night} onPress={handleWardrobePress} />
        </HomeHeaderBar>
        <CompanionDeck snapshot={companion.snapshot} night={night} onMoodAnswer={handleMoodAnswer} below={below} bambooRef={bambooRef} />
      </ScrollView>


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
