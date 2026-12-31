import { createMemoryStorage, type Storage } from '../../services/storage';
import { reminderDefaults, type ReminderPreference, type ReminderPreferences } from '../contracts/reminders';
import { validClockTime } from '../../logic/reminder-time';
import { createChanges } from './changes';

function validPreference(value: ReminderPreference | undefined, fallback: ReminderPreference): ReminderPreference {
  return value && value.time && validClockTime(value.time) ? { time: value.time, enabled: value.enabled === true } : fallback;
}

function validated(value: Partial<ReminderPreferences>): ReminderPreferences {
  const quiet = value.quietHours;
  return { daily_reading: validPreference(value.daily_reading, reminderDefaults.daily_reading),
    night_prayer: validPreference(value.night_prayer, reminderDefaults.night_prayer), privateLockScreen: value.privateLockScreen !== false,
    quietHours: quiet?.start && quiet.end && validClockTime(quiet.start) && validClockTime(quiet.end) ? quiet : reminderDefaults.quietHours };
}

export class ReminderPreferencesRepository {
  private readonly changes = createChanges();
  readonly subscribe = this.changes.subscribe;
  private queue: Promise<unknown> = Promise.resolve();
  settled(): Promise<unknown> { return this.queue; }
  constructor(private readonly storage: Storage = createMemoryStorage()) {}
  async load(): Promise<ReminderPreferences> {
    const raw = await this.storage.getItem('reminder-preferences');
    return raw ? validated(JSON.parse(raw)) : reminderDefaults;
  }
  update(change: (previous: ReminderPreferences) => Promise<ReminderPreferences>): Promise<ReminderPreferences> {
    const result = this.queue.then(async () => {
      const next = validated(await change(await this.load()));
      await this.storage.setItem('reminder-preferences', JSON.stringify(next));
      this.changes.notify();
      return next;
    });
    this.queue = result.catch(() => undefined);
    return result;
  }
}
