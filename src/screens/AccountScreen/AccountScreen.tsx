// ponytail: full-screen Account view matching .agents/home.html .acctv — hero, practice stats,
// reminders, backup data, sign-in/out, and delete account.
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, ScrollView, Text, Pressable, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/src/components/ui/Button';
import { useAuth } from '@/src/context/AuthContext';
import { useDeleteUser } from '@/hooks/useDeleteUser';
import { SignOutConfirmationModal } from '@/src/components/modals/SignOutConfirmationModal';
import SignInBottomSheet, { type SignInBottomSheetHandle } from '@/src/components/SignInBottomSheet';
import { HappiIcon } from '@/src/domains/onboarding/ui/presentation/components/HappiIcon';
import { ActingPose } from '@/src/domains/onboarding/ui/containers/happiPoses';
import { ProgressRing } from '@/src/domains/home/ui/presentation/components/ProgressRing';
import { WEEKLY_GOAL, getMostRecent } from '@/src/domains/home/data/reflectionsStorage';
import { usePracticeCounts } from '@/src/domains/exercises/ui/containers/usePracticeCounts';
import {
  ensureNotificationPermissions, scheduleDailyReminder, saveRemindersConfig, loadRemindersConfig, cancelReminder,
} from '@/src/components/lib/notification-reminders';

const REMINDER_SLOT = 'home_daily';

export function AccountScreen(): React.JSX.Element {
  const router = useRouter();
  const { user, isAnonymous, signOut } = useAuth();
  const isGuest = !user || Boolean(isAnonymous);
  const deleteUserMutation = useDeleteUser();
  const signInSheetRef = useRef<SignInBottomSheetHandle>(null);

  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [hasReflection, setHasReflection] = useState(false);

  const { data: counts } = usePracticeCounts();

  useEffect(() => {
    void getMostRecent().then((recent) => setHasReflection(Boolean(recent)));
    void loadRemindersConfig().then((cfg) => setReminderEnabled(!!cfg[REMINDER_SLOT]?.enabled));
  }, []);

  const lifetimeCount = counts?.lifetime ?? (hasReflection ? 1 : 0);
  const weeklyCount = Math.min(counts?.thisWeek ?? (hasReflection ? 1 : 0), WEEKLY_GOAL);

  const handleToggleReminder = useCallback(async (next: boolean) => {
    const cfg = await loadRemindersConfig();
    if (!next) {
      await cancelReminder(cfg[REMINDER_SLOT]?.notifId);
      await saveRemindersConfig({ ...cfg, [REMINDER_SLOT]: { ...cfg[REMINDER_SLOT], enabled: false } });
      setReminderEnabled(false);
      return;
    }
    const granted = await ensureNotificationPermissions();
    if (!granted) return;
    const id = await scheduleDailyReminder(REMINDER_SLOT, 'Ready to catch one more thought?', { hour: 20, minute: 0 }, '2 minutes.');
    await saveRemindersConfig({ ...cfg, [REMINDER_SLOT]: { hour: 20, minute: 0, enabled: true, notifId: id } });
    setReminderEnabled(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    await deleteUserMutation.mutateAsync();
    setShowDeleteConfirm(false);
    router.replace('/tabs/screens/(onboarding)/premium-onboarding');
  }, [deleteUserMutation, router]);

  const joinedLabel = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '';

  return (
    <View className="flex-1 bg-happy-surface-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 }}>
        <View className="items-center gap-1 px-4 pt-4 pb-6 bg-happy-tint">
          <View className="w-24 h-24 rounded-full overflow-hidden bg-happy-bg items-center justify-center">
            <HappiIcon pose={ActingPose.Content} size={96} />
          </View>
          <Text className="text-t-h font-bold text-happy-label mt-2">
            {isGuest ? 'Guest Profile' : "You're signed in"}
          </Text>
          <Text className="text-t-foot text-happy-label-2 text-center px-4">
            {isGuest ? 'Sign in so your reflections survive a new phone' : `Joined ${joinedLabel}`}
          </Text>
          {isGuest && (
            <View className="w-full mt-3 px-4">
              <Button
                label="Sign in to save progress"
                size="md"
                fullWidth
                onPress={() => signInSheetRef.current?.present()}
              />
            </View>
          )}
        </View>

        <View className="px-4 pt-4">
          <Text className="text-t-foot font-medium text-happy-label-2 mb-2">Your practice</Text>
          <View className="flex-row gap-2">
            <View className="flex-1 px-4 py-4 rounded-2xl bg-happy-bg">
              <Text className="text-t-cap text-happy-label-2">Practices completed</Text>
              <Text className="font-display text-t-num font-semibold text-happy-label mt-0.5">{lifetimeCount}</Text>
            </View>
            <View className="flex-1 px-4 py-4 rounded-2xl bg-happy-bg">
              <Text className="text-t-cap text-happy-label-2">This week</Text>
              <View className="flex-row items-center gap-2 mt-0.5">
                <ProgressRing value={weeklyCount} goal={WEEKLY_GOAL} size={22} trackColor="#e5e5e5" />
                <Text className="font-display text-t-num font-semibold text-happy-label">{weeklyCount} of {WEEKLY_GOAL}</Text>
              </View>
            </View>
          </View>

          <Text className="text-t-foot font-medium text-happy-label-2 mt-4 mb-2">Reminders</Text>
          <View className="rounded-2xl bg-happy-bg px-4">
            <View className="flex-row items-center justify-between min-h-14 border-b-2 border-happy-sep">
              <Text className="text-t-body text-happy-label">Daily reminder</Text>
              <Switch value={reminderEnabled} onValueChange={handleToggleReminder} />
            </View>
          </View>

          <Text className="text-t-foot font-medium text-happy-label-2 mt-4 mb-2">Your data</Text>
          <View className="rounded-2xl bg-happy-bg px-4">
            <View className="flex-row items-center justify-between min-h-14">
              <Text className="text-t-body text-happy-label">Backup</Text>
              <Text className="text-t-sub font-medium text-happy-label-2">Backed up just now</Text>
            </View>
          </View>

          <Text className="text-t-foot font-medium text-happy-label-2 mt-4 mb-2">Account</Text>
          <View className="rounded-2xl bg-happy-bg px-4">
            {isGuest ? (
              <Pressable
                onPress={() => signInSheetRef.current?.present()}
                className="min-h-14 justify-center"
              >
                <Text className="text-t-body font-semibold text-happy-ink">Sign in or create account</Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => setShowSignOutConfirm(true)} className="min-h-14 justify-center">
                <Text className="text-t-body text-happy-label">Sign out</Text>
              </Pressable>
            )}
          </View>

          <View className="mt-4 rounded-2xl bg-happy-bg px-4">
            <Pressable onPress={() => setShowDeleteConfirm(true)} className="min-h-14 justify-center">
              <Text className="text-t-body text-happy-danger">Delete account</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <SignOutConfirmationModal
        isSignoutOPen={showSignOutConfirm}
        handleClose={() => setShowSignOutConfirm(false)}
        onConfirm={signOut}
      />

      {showDeleteConfirm && (
        <View className="absolute inset-0 items-center justify-center bg-black/40 px-6">
          <View className="w-full p-5 rounded-2xl bg-happy-bg">
            <Text className="text-t-h font-bold text-happy-label">Delete your account?</Text>
            <Text className="text-t-body text-happy-label-2 mt-2 mb-4">
              This removes your reflections from Happy, on this phone and in the cloud. It can't be undone.
            </Text>
            <Pressable
              onPress={handleConfirmDelete}
              disabled={deleteUserMutation.isPending}
              className="min-h-14 items-center justify-center rounded-pill bg-happy-danger mb-2"
            >
              <Text className="text-t-body font-bold text-white">
                {deleteUserMutation.isPending ? 'Deleting…' : 'Delete account'}
              </Text>
            </Pressable>
            <Pressable onPress={() => setShowDeleteConfirm(false)} className="min-h-11 items-center justify-center">
              <Text className="text-t-foot font-medium text-happy-label-3">Keep my account</Text>
            </Pressable>
          </View>
        </View>
      )}

      <SignInBottomSheet ref={signInSheetRef} source="home" />
    </View>
  );
}
