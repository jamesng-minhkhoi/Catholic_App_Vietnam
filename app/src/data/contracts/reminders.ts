import type { QuietHours, ReminderTime } from '../../services/reminders';

export type DailyReminderKind = 'daily_reading' | 'night_prayer';
export type ReminderPreference = { readonly enabled: boolean; readonly time: ReminderTime };
export type ReminderPreferences = {
  readonly daily_reading: ReminderPreference;
  readonly night_prayer: ReminderPreference;
  readonly privateLockScreen: boolean;
  readonly quietHours: QuietHours;
};

export const reminderDefaults: ReminderPreferences = {
  daily_reading: { enabled: false, time: { hour: 6, minute: 30 } },
  night_prayer: { enabled: false, time: { hour: 21, minute: 0 } },
  privateLockScreen: true,
  quietHours: { start: { hour: 22, minute: 0 }, end: { hour: 6, minute: 0 } },
};
