import { fromIsoDate, toIsoDate } from './date';
export function visitDateValue(iso: string): Date {
  const value = fromIsoDate(iso);
  if (!value) throw new Error('invalid-visit-date');
  const date = new Date(0); date.setFullYear(value.year, value.month - 1, value.day); date.setHours(12, 0, 0, 0); return date;
}
export function visitIso(date: Date) { return toIsoDate({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() }); }
export function visitDateLabel(iso: string, language: string) { return new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(visitDateValue(iso)); }
