import { useSelection } from '../provider';
import { useState } from 'react';
import { adjacentMonth, agendaDates, weeksFor } from '../../logic/agenda';
import { fromIsoDate, toIsoDate, toMonthKey, weekdayIndex, type CalendarDate } from '../../logic/date';
import { useMonth } from './use-day';
import { useToday } from './use-today';
import { useFeasts } from './use-feasts';

export { picture } from './pictures';

function useRecords(date: CalendarDate) {
  const next = adjacentMonth(date, true);
  const current = useMonth(toMonthKey(date.year, date.month));
  const following = useMonth(toMonthKey(next.year, next.month));
  const feasts = useFeasts(date.year);
  const records = [...current.data ?? [], ...following.data ?? []];
  const great = new Set(feasts.data?.filter(item => item.isGreatFeast).map(item => item.date));
  return {
    loading: current.status === 'loading' || following.status === 'loading',
    records: new Map(records.filter(item => item.hasData && item.titleVi).map(item => [item.date, item])),
    great,
  };
}

export function useAgenda() {
  const today = useToday();
  const [choice, choose] = useSelection();
  const [folded, fold] = useState(false);
  const date = choice ?? today;
  const { records, loading, great } = useRecords(date);
  const todayKey = toIsoDate(today);
  const selected = toIsoDate(date);
  function describe(cell: CalendarDate) {
    const key = toIsoDate(cell);
    const record = records.get(key);
    return {
      ...cell, key, record, weekday: weekdayIndex(cell), today: key === todayKey,
      chosen: key === selected, otherMonth: cell.month !== date.month,
      monthBreak: cell.month !== date.month && cell.day === 1,
      greatFeast: Boolean(record?.isGreatFeast || great.has(key)),
    };
  }
  const rows = agendaDates(date).map(describe);
  return {
    date, folded, loading,
    weeks: weeksFor(date, folded).map(week => week.map(cell => cell && describe(cell))),
    weekdays: Array.from({ length: 7 }, (_, i) => i),
    key: selected, rows, last: rows.at(-1),
    select: (key: string) => choose(fromIsoDate(key) ?? today),
    reset: () => choose(undefined),
    toggle: () => fold(!folded),
    previous: () => choose(adjacentMonth(date, false)),
    next: () => choose(adjacentMonth(date, true)),
  };
}

// Keep the authoritative title for detail and spoken accessibility; avoid repeating the weekday in the agenda only.
const vietnameseWeekdays = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chúa Nhật'];
export function agendaTitle(title: string | null | undefined, weekday: number) {
  if (!title) return undefined;
  const prefix = vietnameseWeekdays[weekday];
  if (!prefix || !title.toLocaleLowerCase('vi').startsWith(prefix.toLocaleLowerCase('vi') + ' ')) return title;
  const remaining = title.slice(prefix.length).trim();
  return remaining ? remaining[0].toLocaleUpperCase('vi') + remaining.slice(1) : title;
}
export function agendaFeastPhoto(asset?: string | null) {
  if (asset === 'feasts/hien-linh-wide.webp') return require('../../../assets/photos/approved-c4/lich-ngang.jpg') as number;
  return undefined;
}
