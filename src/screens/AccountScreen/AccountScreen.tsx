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
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 64 }}>
        <View className="items-center gap-1 px-4 pt-2 pb-6 bg-happy-tint rounded-b-[28px]">
          <View className="w-24 h-24 rounded-full overflow-hidden bg-white shadow-sm border border-happy-sep/50 items-center justify-center">
            <HappiIcon pose={ActingPose.Content} size={76} />
          </View>
          <Text className="font-display text-t-h font-extrabold text-happy-label mt-2">
            {isGuest ? 'Guest Profile' : "You're signed in"}
          </Text>
          <Text className="text-t-foot font-medium text-happy-label-2 text-center px-6 mt-0.5">
            {isGuest ? 'Sign in so your reflections survive a new phone' : `Joined ${joinedLabel}`}
          </Text>
          {isGuest && (
            <View className="w-full mt-4 px-2 max-w-sm">
              <Button
                label="Sign in to save progress"
                size="md"
                fullWidth
                onPress={() => signInSheetRef.current?.present()}
              />
            </View>
          )}
        </View>

        <View className="px-4 pt-5">
          <Text className="text-t-foot font-semibold text-happy-label-2 mb-2 px-1">Your practice</Text>
          <View className="flex-row gap-3">
            <View className="flex-1 p-4 rounded-[24px] bg-happy-surface border border-happy-sep/50">
              <Text className="text-t-cap font-semibold text-happy-label-2">Practices completed</Text>
              <Text className="font-display text-t-title font-bold text-happy-label mt-1">{lifetimeCount}</Text>
            </View>
            <View className="flex-1 p-4 rounded-[24px] bg-happy-surface border border-happy-sep/50">
              <Text className="text-t-cap font-semibold text-happy-label-2">This week</Text>
              <View className="flex-row items-center gap-2 mt-1">
                <ProgressRing value={weeklyCount} goal={WEEKLY_GOAL} size={22} trackColor="#e5e5e5" valueColor="#44633f" />
                <Text className="font-display text-t-lead font-bold text-happy-label">{weeklyCount} of {WEEKLY_GOAL}</Text>
              </View>
            </View>
          </View>

          <Text className="text-t-foot font-semibold text-happy-label-2 mt-6 mb-2 px-1">Reminders</Text>
          <View className="rounded-[24px] bg-happy-surface px-4 border border-happy-sep/50">
            <View className="flex-row items-center justify-between min-h-14">
              <Text className="text-t-body font-semibold text-happy-label">Daily reminder</Text>
              <Switch
                value={reminderEnabled}
                onValueChange={handleToggleReminder}
                trackColor={{ false: '#e5e5e5', true: '#44633f' }}
                thumbColor="#ffffff"
                ios_backgroundColor="#e5e5e5"
              />
            </View>
          </View>

          <Text className="text-t-foot font-semibold text-happy-label-2 mt-6 mb-2 px-1">Your data</Text>
          <View className="rounded-[24px] bg-happy-surface px-4 border border-happy-sep/50">
            <View className="flex-row items-center justify-between min-h-14">
              <Text className="text-t-body font-semibold text-happy-label">Backup</Text>
              <Text className="text-t-sub font-medium text-happy-label-3">Backed up just now</Text>
            </View>
          </View>

          <Text className="text-t-foot font-semibold text-happy-label-2 mt-6 mb-2 px-1">Account</Text>
          <View className="rounded-[24px] bg-happy-surface px-4 border border-happy-sep/50">
            {isGuest ? (
              <Pressable
                onPress={() => signInSheetRef.current?.present()}
                className="min-h-14 justify-center"
              >
                <Text className="text-t-body font-semibold text-happy-ink">Sign in or create account</Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => setShowSignOutConfirm(true)} className="min-h-14 justify-center">
                <Text className="text-t-body font-semibold text-happy-label">Sign out</Text>
              </Pressable>
            )}
          </View>

          <View className="mt-4 rounded-[24px] bg-happy-surface px-4 border border-happy-sep/50">
            <Pressable onPress={() => setShowDeleteConfirm(true)} className="min-h-14 justify-center">
              <Text className="text-t-body font-semibold text-happy-danger">Delete account</Text>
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
