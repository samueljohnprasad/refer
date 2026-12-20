// ponytail: completion + reminder side effects for the hatch flow. Reuses the old flow's completion flag
// ('onboarding_completed', read by useOnboardingStatus) and the shared notification-reminders helpers.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/src/network/auth/supabase';
import {
  cancelReminder,
  ensureNotificationPermissions,
  loadRemindersConfig,
  saveRemindersConfig,
  scheduleDailyReminder,
} from '@/src/components/lib/notification-reminders';
import { ONBOARDING_KEY } from '@/hooks/data/useCompleteOnboarding';
import { REMINDER_HOUR, type TimeId } from '../domain/hatch';

const REMINDER_SLOT = 'hatch_nudge';

/** H11 "Turn on": the real system prompt (only reached after a time chip), then a daily local notification. */
export async function scheduleHatchReminder(time: TimeId, pandaName: string): Promise<boolean> {
  try {
    if (!(await ensureNotificationPermissions())) return false;
    const hour = REMINDER_HOUR[time];
    const body = `From ${pandaName}: One small thought, if you'd like.`;
    const cfg = await loadRemindersConfig();
    await cancelReminder(cfg[REMINDER_SLOT]?.notifId); // re-running onboarding must replace the old nudge, not stack a second
    const notifId = await scheduleDailyReminder(REMINDER_SLOT, 'Happy', { hour, minute: 0 }, body);
    await saveRemindersConfig({ ...cfg, [REMINDER_SLOT]: { enabled: true, hour, minute: 0, notifId, title: 'Happy', body } });
    return true;
  } catch {
    return false;
  }
}

/** Home's gate (useOnboardingStatus) reads this flag first; without it a cold start would send the user back to H1 */
export async function markOnboardingSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
  } catch {
    // ponytail: guest storage failure is non-fatal
  }
}

/** awaits only the local flag (Home's gate); the profile sync runs in the background so Home never waits on the network */
export async function completeHatch(userId: string | undefined, userName: string): Promise<void> {
  await markOnboardingSeen();
  if (!userId) return;
  // upsert (as the old flow did): an anonymous user may have no profile row yet, and update would touch nothing
  const sync = supabase
    .from('profiles')
    .upsert({ id: userId, onboarding_completed: true, ...(userName ? { display_name: userName } : {}) }, { onConflict: 'id' });
  // ponytail: proceed in guest mode if supabase fails
  void Promise.resolve(sync)
    .then(({ error }) => { if (error) console.warn('[hatch] profile sync failed', error.message); })
    .catch(() => undefined);
}
