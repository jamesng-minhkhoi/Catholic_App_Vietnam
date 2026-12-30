export type ReminderKind = 'daily_reading' | 'night_prayer' | 'great_feast' | 'mass';

export type ReminderTime = {
  readonly hour: number;
  readonly minute: number;
};

export type QuietHours = {
  readonly start: ReminderTime;
  readonly end: ReminderTime;
};

export type ReminderRequest = {
  readonly id: string;
  readonly kind: ReminderKind;
  readonly time: ReminderTime;
  readonly enabled: boolean;
  readonly churchId?: string;
  readonly offsetMinutes?: number;
  readonly quietHours?: QuietHours;
};

export type ReminderPermission = 'undetermined' | 'granted' | 'denied' | 'unavailable';

export interface ReminderService {
  getPermission(): Promise<ReminderPermission>;
  requestPermission(): Promise<ReminderPermission>;
  schedule(request: ReminderRequest): Promise<string>;
  cancel(id: string): Promise<void>;
  cancelAll(): Promise<void>;
}
