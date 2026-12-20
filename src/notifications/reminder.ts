import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { t } from '../i18n';

// ---------------------------------------------------------------------------
// The optional daily reminder. It is a LOCAL notification: the phone schedules
// it by itself. No server, no push service, nothing leaves the phone.
// The message never includes health numbers (it can show on a locked screen).
// ---------------------------------------------------------------------------

const CHANNEL_ID = 'daily-reminder';

/** Show the reminder even if the app happens to be open. Call once at startup. */
export function configureNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Asks permission if needed. Returns false if the user (or phone) said no. */
async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** 'unsupported' only happens in the web version (see reminder.web.ts). */
export type ReminderResult = 'scheduled' | 'denied' | 'unsupported';

export async function scheduleDailyReminder(hour: number, minute: number): Promise<ReminderResult> {
  if (!(await ensurePermission())) return 'denied';
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Daily reminder',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  // Only one reminder ever exists: clear the old one first.
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    // In the language chosen when the reminder was turned on (or its time changed).
    content: {
      title: t().notification.title,
      body: t().notification.body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });
  return 'scheduled';
}

export async function cancelDailyReminder(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
