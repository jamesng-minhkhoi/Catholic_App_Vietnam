import { fromIsoDate, weekdayIndex, toIsoDate } from '../../logic/date';
import { useToday } from './use-today';
import { useCallback } from 'react';
import type { HourOffice, HourOfficeKey } from '../contracts/hours';
import { useRepositories, useSelection } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function hourWeekday(date: string) {
  const value = fromIsoDate(date);
  return value ? weekdayIndex(value) : undefined;
}

export function useHours(date: string): Loadable<readonly HourOffice[]> {
  const { hours } = useRepositories();
  const load = useCallback(() => hours.listByDate(date), [hours, date]);
  return useLoadable(load);
}

export function useHour(date: string, office: HourOfficeKey): Loadable<HourOffice> {
  const { hours } = useRepositories();
  const load = useCallback(() => hours.getByOffice(date, office), [hours, date, office]);
  return useLoadable(load);
}

export function useHourById(officeId: string): Loadable<HourOffice> {
  const { hours } = useRepositories();
  const load = useCallback(() => hours.getById(officeId), [hours, officeId]);
  return useLoadable(load);
}

export function useSelectedHours() {
  const [selected] = useSelection();
  const today = useToday();
  const date = selected ?? today;
  const iso = toIsoDate(date);
  return { date, iso, ...useHours(iso) };
}
