import { fromIsoDate, weekdayIndex } from '../../logic/date';
import { useFeastByDate } from './use-feasts';
import { useReading } from './use-reading';
import { picture, dayFocal } from './pictures';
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

function dayHeader(record: DayRecord | null, feast: ReturnType<typeof useFeastByDate>['data']) {
  const asset = record?.heroAsset ?? feast?.wideAsset;
  return {
    title: record?.titleVi ?? feast?.nameVi,
    source: record?.sourceId ?? feast?.sourceId,
    photo: picture(asset),
    focal: dayFocal(asset),
  };
}

export function useDayDetails(date: string) {
  const { days } = useRepositories();
  const day = useDay(date);
  const reading = useReading(date);
  const feast = useFeastByDate(date);
  const record = day.data;
  const header = dayHeader(record, feast.data);
  return {
    ...header, source: header.source ?? days.sourceFor(date),
    civil: record && { day: record.dayOfMonth, month: record.month,
      weekday: weekdayIndex({ year: record.year, month: record.month, day: record.dayOfMonth }) },
    meta: [record?.subtitleVi, record?.lunarDateLabelVi].filter(Boolean).join(', '),
    items: reading.data?.items ?? [],
    loading: day.status === 'loading' || feast.status === 'loading' || reading.status === 'loading',
    invalid: !fromIsoDate(date),
  };
}
