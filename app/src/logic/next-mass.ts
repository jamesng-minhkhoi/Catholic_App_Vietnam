import type { CalendarDate } from './date';
import { addDays, toIsoDate, weekdayIndex } from './date';
import { minutesToTime, parseTimeToMinutes } from './time';
import { toVietnamDate, toVietnamInstant, vietnamMinutesOfDay } from './vietnam-time';

export type WeeklyMassTimes = {
  readonly weekday: readonly string[];
  readonly saturday: readonly string[];
  readonly sunday: readonly string[];
};

export type SpecialMassDay = {
  readonly date: string;
  readonly times: readonly string[];
};

export type MassTimetable = WeeklyMassTimes & {
  readonly specialDays?: readonly SpecialMassDay[];
};

export type NextMass = {
  readonly date: string;
  readonly time: string;
  readonly minutesUntil: number;
  readonly isToday: boolean;
};

const SEARCH_DAYS = 366;

export function nextMass(timetable: MassTimetable, now: Date): NextMass | null {
  const today = toVietnamDate(now);
  const nowMinutes = vietnamMinutesOfDay(now);
  for (let offset = 0; offset <= SEARCH_DAYS; offset += 1) {
    const date = addDays(today, offset);
    const iso = toIsoDate(date);
    const times = timesForDate(timetable, date, iso);
    if (times.length === 0) continue;
    let best: number | null = null;
    for (const raw of times) {
      const minutes = parseTimeToMinutes(raw);
      if (minutes === null) continue;
      if (offset === 0 && minutes < nowMinutes) continue;
      if (best === null || minutes < best) best = minutes;
    }
    if (best === null) continue;
    return {
      date: iso,
      time: minutesToTime(best),
      minutesUntil: minutesBetween(now, date, best),
      isToday: offset === 0,
    };
  }
  return null;
}

export function timetableFromSchedules(
  schedules: readonly { readonly id: string; readonly times: readonly string[] }[],
  specialDays: readonly SpecialMassDay[] = [],
): MassTimetable {
  const weekday: string[] = [];
  const saturday: string[] = [];
  const sunday: string[] = [];
  for (const schedule of schedules) {
    if (schedule.id.endsWith('-sun')) sunday.push(...schedule.times);
    else if (schedule.id.endsWith('-sat')) saturday.push(...schedule.times);
    else if (schedule.id.endsWith('-weekday')) weekday.push(...schedule.times);
  }
  return { weekday, saturday, sunday, specialDays };
}

function timesForDate(timetable: MassTimetable, date: CalendarDate, iso: string): readonly string[] {
  const special = timetable.specialDays?.find((day) => day.date === iso);
  if (special) return special.times;
  const weekday = weekdayIndex(date);
  if (weekday === 6) return timetable.sunday;
  if (weekday === 5) return timetable.saturday;
  return timetable.weekday;
}

function minutesBetween(now: Date, date: CalendarDate, minutesOfDay: number): number {
  return Math.max(0, Math.round((toVietnamInstant(date, minutesOfDay).getTime() - now.getTime()) / 60_000));
}
