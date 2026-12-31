import { useCallback, useState } from 'react';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import { reminderService, type ReminderTime, type QuietHours } from '../../services/reminders';
import { isQuiet, clockLabel } from '../../logic/reminder-time';
import type { DailyReminderKind, ReminderPreferences } from '../contracts/reminders';
import { openSettings } from '../../services/links';
export type { ReminderTime } from '../../services/reminders';

export function useReminderPreferences() {
  const { reminders } = useRepositories();
  const load = useCallback(() => reminders.load(), [reminders]);
  return useLoadable(load, reminders.subscribe);
}

async function ensurePermission() {
  const status = await reminderService.getPermission();
  if (status === 'granted') return;
  if (status === 'undetermined' && await reminderService.requestPermission() === 'granted') return;
  throw new Error('denied');
}

async function applyReminder(kind: DailyReminderKind, enabled: boolean, time: ReminderTime, title: string, current: ReminderPreferences) {
  if (enabled) {
    if (isQuiet(time, current.quietHours.start, current.quietHours.end)) throw new Error('quiet');
    await ensurePermission();
    await reminderService.schedule({ id: kind, kind, enabled, time, title });
  } else await reminderService.cancel(kind);
  return { ...current, [kind]: { enabled, time } };
}

export function useReminderSettings() {
  const { reminders } = useRepositories();
  const state = useReminderPreferences();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  async function change(kind: DailyReminderKind, enabled: boolean, time: ReminderTime, title: string) {
    if (busy) return;
    setBusy(true); setError(undefined);
    try { await reminders.update(current => applyReminder(kind, enabled, time, title, current)); }
    catch (e) { setError(e instanceof Error ? e.message : 'failed'); }
    finally { setBusy(false); }
  }
  async function changeQuietHours(quietHours: QuietHours) {
    if (busy) return;
    setBusy(true); setError(undefined);
    try { await reminders.update(async current => {
      const conflicts = (['daily_reading', 'night_prayer'] as const).some(kind => current[kind].enabled &&
        isQuiet(current[kind].time, quietHours.start, quietHours.end));
      if (conflicts) throw new Error('quiet');
      return { ...current, quietHours };
    }); } catch (e) { setError(e instanceof Error ? e.message : 'failed'); }
    finally { setBusy(false); }
  }
  async function changePrivacy(privateLockScreen: boolean, neutral: string, titles: Record<DailyReminderKind, string>) {
    if (busy) return;
    setBusy(true); setError(undefined);
    try { await reminders.update(async current => {
      for (const kind of ['daily_reading', 'night_prayer'] as const) {
        if (current[kind].enabled) await reminderService.schedule({ id: kind, kind, enabled: true, time: current[kind].time,
          title: privateLockScreen ? neutral : titles[kind] });
      }
      return { ...current, privateLockScreen };
    }); } catch (e) { setError(e instanceof Error ? e.message : 'failed'); }
    finally { setBusy(false); }
  }
  return { ...state, busy, error, change, changeQuietHours, changePrivacy, clockLabel, openSettings };
}

export function timeDate(time: ReminderTime) {
  const date = new Date();
  date.setHours(time.hour, time.minute, 0, 0);
  return date;
}
