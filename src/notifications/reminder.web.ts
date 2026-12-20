import type { ReminderResult } from './reminder';

// WEB VERSION: browsers can't schedule a daily reminder while the page is
// closed, so reminders are a phone-app-only feature.

export function configureNotifications(): void {}

export async function scheduleDailyReminder(_hour: number, _minute: number): Promise<ReminderResult> {
  return 'unsupported';
}

export async function cancelDailyReminder(): Promise<void> {}
