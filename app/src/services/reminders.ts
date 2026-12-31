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
  readonly title: string;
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

const CHANNEL = 'ngay-moi-reminders';
const PREFIX = 'ngay-moi:';
const notificationModule = () => import('expo-notifications');

async function permission(request: boolean): Promise<ReminderPermission> {
  try {
    const notifications = await notificationModule();
    if (request) {
      await notifications.setNotificationChannelAsync(CHANNEL, { name: CHANNEL, importance: notifications.AndroidImportance.DEFAULT });
    }
    const result = request ? await notifications.requestPermissionsAsync() : await notifications.getPermissionsAsync();
    return result.granted ? 'granted' : result.status === 'undetermined' ? 'undetermined' : 'denied';
  } catch { return 'unavailable'; }
}

function identifier(id: string) { return PREFIX + id; }

export const reminderService: ReminderService = {
  getPermission: () => permission(false),
  requestPermission: () => permission(true),
  async schedule(request) {
    if (!request.enabled || !['daily_reading', 'night_prayer'].includes(request.kind)) throw new Error('reminder-not-supported');
    const notifications = await notificationModule();
    const id = identifier(request.id);
    return notifications.scheduleNotificationAsync({ identifier: id, content: { title: request.title, data: { reminder: request.kind } },
      trigger: { type: notifications.SchedulableTriggerInputTypes.DAILY, hour: request.time.hour, minute: request.time.minute, channelId: CHANNEL } });
  },
  async cancel(id) {
    const notifications = await notificationModule();
    await notifications.cancelScheduledNotificationAsync(identifier(id));
  },
  async cancelAll() {
    const notifications = await notificationModule();
    const scheduled = await notifications.getAllScheduledNotificationsAsync();
    await Promise.all(scheduled.filter(item => item.identifier.startsWith(PREFIX)).map(item => notifications.cancelScheduledNotificationAsync(item.identifier)));
  },
};

type OpenedReminder = 'daily_reading' | 'night_prayer';

function openedKind(id: string): OpenedReminder | null {
  if (id === identifier('daily_reading')) return 'daily_reading';
  if (id === identifier('night_prayer')) return 'night_prayer';
  return null;
}

export function onReminderOpened(listener: (kind: OpenedReminder) => void) {
  let active = true;
  let remove: (() => void) | undefined;
  let processed: string | undefined;
  void notificationModule().then(notifications => {
    if (!active) return;
    const handle = (response: import('expo-notifications').NotificationResponse | null) => {
      if (!active || !response || response.actionIdentifier !== notifications.DEFAULT_ACTION_IDENTIFIER) return;
      const { notification } = response;
      const kind = openedKind(notification.request.identifier);
      if (!kind) return;
      const delivery = `${kind}:${notification.date}`;
      if (processed === delivery) return;
      processed = delivery;
      listener(kind);
      notifications.clearLastNotificationResponse();
    };
    const subscription = notifications.addNotificationResponseReceivedListener(handle);
    remove = () => subscription.remove();
    handle(notifications.getLastNotificationResponse());
  }).catch(() => undefined);
  return () => { active = false; remove?.(); };
}
