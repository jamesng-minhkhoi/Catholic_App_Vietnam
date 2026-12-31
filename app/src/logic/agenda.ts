import { addDays, daysInMonth, monthGrid, toIsoDate, weekdayIndex, type CalendarDate } from './date';

export function adjacentMonth(date: CalendarDate, forward: boolean) {
  return addDays({ ...date, day: forward ? daysInMonth(date.year, date.month) : 1 }, forward ? 1 : -1);
}

export function weeksFor(date: CalendarDate, folded: boolean) {
  const first = { ...date, day: 1 };
  const start = addDays(first, -weekdayIndex(first));
  return monthGrid(date.year, date.month).map((week, index) =>
    week.map((cell, column) => cell ?? (folded ? addDays(start, index * 7 + column) : null)));
}

export function agendaDates(date: CalendarDate) {
  const next = adjacentMonth(date, true);
  const count = daysInMonth(date.year, date.month) - date.day + 1 + daysInMonth(next.year, next.month);
  return Array.from({ length: count }, (_, index) => addDays(date, index));
}

export function nextFeast<T extends { date: string; isGreatFeast: boolean }>(today: CalendarDate, items: readonly T[]) {
  const iso = toIsoDate(today);
  return items.filter(item => item.isGreatFeast && item.date > iso)
    .sort((a, b) => a.date.localeCompare(b.date)).shift();
}
