import { useState } from 'react';
import { useRepositories } from '../provider';
import { useSaved } from './use-saved';
import { fromIsoDate } from '../../logic/date';
import type { HourOffice } from '../contracts/hours';

export function useHourProgress(date: string, office?: HourOffice | null) {
  const { saved } = useRepositories();
  const { data } = useSaved();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const key = office && fromIsoDate(date) ? `${date}:${office.office}` : undefined;
  const progress = key && data?.hourProgress?.[key];
  const index = progress && !progress.completed && office ? Math.min(progress.index, office.parts.length - 1) : 0;
  async function select(next: number, completed = false) {
    if (!key || !office || busy || !data || !Number.isInteger(next) || next < 0 || next >= office.parts.length) return false;
    setBusy(true); setFailed(false);
    try {
      await saved.update(previous => ({ ...previous, hourProgress: { ...previous.hourProgress, [key]: { index: next, completed } } }));
      return true;
    } catch { setFailed(true); return false; }
    finally { setBusy(false); }
  }
  return { index, select, busy: busy || !data, failed };
}
