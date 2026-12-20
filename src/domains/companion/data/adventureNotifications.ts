// The one place that schedules or cancels the Adventure's local notification (R17, AD-C14): a single
// `DATE`-trigger reminder at the trip's end, never two, never re-prompting for permission.
import * as Notifications from 'expo-notifications';

const IDENTIFIER = 'adventure-trip';

export async function scheduleArrival(tripEndsAt: string): Promise<void> {
  try {
    const perms = await Notifications.getPermissionsAsync();
    if (!perms.granted) return;
    await Notifications.cancelScheduledNotificationAsync(IDENTIFIER);
    await Notifications.scheduleNotificationAsync({
      identifier: IDENTIFIER,
      content: { title: 'Happi', body: 'Happi is back with a story.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(tripEndsAt) },
    });
  } catch {}
}

export async function cancelArrival(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(IDENTIFIER);
  } catch {}
}
