import { useCallback } from 'react';
import type { DayRecord } from '../contracts/days';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useDay(date: string): Loadable<DayRecord> {
  const { days } = useRepositories();
  const load = useCallback(() => days.getDay(date), [days, date]);
  return useLoadable(load);
}

export function useMonth(month: string): Loadable<readonly DayRecord[]> {
  const { days } = useRepositories();
  const load = useCallback(() => days.getMonth(month), [days, month]);
  return useLoadable(load);
}
