import type { CalendarDate } from './date';
import { toIsoDate } from './date';

export const VIETNAM_OFFSET_MINUTES = 7 * 60;

export function toVietnamDate(instant: Date): CalendarDate {
  const shifted = new Date(instant.getTime() + VIETNAM_OFFSET_MINUTES * 60_000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

export function vietnamDateIso(instant: Date): string {
  return toIsoDate(toVietnamDate(instant));
}

export function vietnamMinutesOfDay(instant: Date): number {
  const shifted = new Date(instant.getTime() + VIETNAM_OFFSET_MINUTES * 60_000);
  return shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
}

export function toVietnamInstant(date: CalendarDate, minutesOfDay: number): Date {
  const base = Date.UTC(date.year, date.month - 1, date.day, 0, 0, 0, 0);
  return new Date(base + minutesOfDay * 60_000 - VIETNAM_OFFSET_MINUTES * 60_000);
}
