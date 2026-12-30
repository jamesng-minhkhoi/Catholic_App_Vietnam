export type CalendarDate = {
  readonly year: number;
  readonly month: number;
  readonly day: number;
};

export function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

export function daysInMonth(year: number, month: number): number {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) return 0;
  if (month === 2 && isLeapYear(year)) return 29;
  return MONTH_DAYS[month - 1] ?? 0;
}

export function isValidCalendarDate(date: CalendarDate): boolean {
  if (!Number.isInteger(date.year) || !Number.isInteger(date.month) || !Number.isInteger(date.day)) return false;
  const lastDay = daysInMonth(date.year, date.month);
  return lastDay > 0 && date.day >= 1 && date.day <= lastDay;
}

export function toIsoDate(date: CalendarDate): string {
  if (!isValidCalendarDate(date)) throw new RangeError('invalid-calendar-date');
  return `${String(date.year).padStart(4, '0')}-${padTwo(date.month)}-${padTwo(date.day)}`;
}

export function fromIsoDate(value: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  return isValidCalendarDate(date) ? date : null;
}

export function toMonthKey(year: number, month: number): string {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError('invalid-month');
  }
  return `${String(year).padStart(4, '0')}-${padTwo(month)}`;
}

export function fromMonthKey(key: string): { readonly year: number; readonly month: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (!Number.isInteger(year) || month < 1 || month > 12) return null;
  return { year, month };
}

export function addDays(date: CalendarDate, amount: number): CalendarDate {
  if (!isValidCalendarDate(date)) throw new RangeError('invalid-calendar-date');
  const shifted = new Date(Date.UTC(date.year, date.month - 1, date.day + Math.trunc(amount)));
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

export function compareDates(left: CalendarDate, right: CalendarDate): number {
  if (left.year !== right.year) return left.year - right.year;
  if (left.month !== right.month) return left.month - right.month;
  return left.day - right.day;
}

export function isSameDate(left: CalendarDate, right: CalendarDate): boolean {
  return left.year === right.year && left.month === right.month && left.day === right.day;
}

export function weekdayIndex(date: CalendarDate): number {
  if (!isValidCalendarDate(date)) throw new RangeError('invalid-calendar-date');
  const weekday = new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay();
  return (weekday + 6) % 7;
}

export function monthGrid(year: number, month: number): readonly (CalendarDate | null)[][] {
  const count = daysInMonth(year, month);
  if (count === 0) return [];
  const offset = weekdayIndex({ year, month, day: 1 });
  const weekCount = Math.ceil((offset + count) / 7);
  const weeks: (CalendarDate | null)[][] = [];
  for (let week = 0; week < weekCount; week += 1) {
    const cells: (CalendarDate | null)[] = [];
    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const day = week * 7 + dayIndex - offset + 1;
      cells.push(day >= 1 && day <= count ? { year, month, day } : null);
    }
    weeks.push(cells);
  }
  return weeks;
}

export function formatDottedDate(date: CalendarDate): string {
  return `${date.day}.${date.month}`;
}
