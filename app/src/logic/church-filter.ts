import { distanceBetween } from './church-search';
import { hasRealCoords } from './church-format';
import { weekdayIndex } from './date';
import { foldVietnamese } from './search';
import { minutesToTime, parseTimeToMinutes } from './time';
import { toVietnamDate, vietnamMinutesOfDay } from './vietnam-time';

export type PlaceFilter =
  | { readonly kind: 'all' }
  | { readonly kind: 'nearby' }
  | { readonly kind: 'province'; readonly province: string }
  | { readonly kind: 'ward'; readonly ward: string; readonly province: string }
  | { readonly kind: 'diocese'; readonly dioceseId: string };

export type DayFilter = 'all' | 'today' | 'weekday' | 'saturday' | 'sunday';
export type TimeOfDayFilter = 'all' | 'morning' | 'afternoon' | 'evening';
export type QuickChipKey = '' | 'nearby' | 'evening' | 'sunday';
export type FilterKey = 'place' | 'day' | 'timeOfDay' | 'language' | 'kind';

export type ChurchFilter = {
  readonly place: PlaceFilter;
  readonly day: DayFilter;
  readonly timeOfDay: TimeOfDayFilter;
  readonly language: string;
  readonly kind: string;
};
export type FilterableSchedule = { readonly id: string; readonly groupVi: string; readonly times: readonly string[]; readonly language?: string };
export type FilterableChurch = {
  readonly id: string; readonly wardVi: string; readonly addressVi: string; readonly provinceVi: string;
  readonly dioceseId: string; readonly kind?: string; readonly scheduleStatus: 'verified' | 'missing' | 'stale';
  readonly schedules: readonly FilterableSchedule[]; readonly coords: { readonly lat: number; readonly lng: number; readonly sample: boolean };
};
export const EMPTY_CHURCH_FILTER: ChurchFilter = { place: { kind: 'all' }, day: 'all', timeOfDay: 'all', language: '', kind: '' };

export const EVENING_START_MINUTES = 16 * 60;
const AFTERNOON_START_MINUTES = 12 * 60;
export const NEARBY_UNKNOWN_RADIUS_KM = 5;

export function hasScheduleFilter(filter: ChurchFilter): boolean {
  return filter.day !== 'all' || filter.timeOfDay !== 'all' || filter.language !== '';
}

function dayBucket(now: Date): 'weekday' | 'saturday' | 'sunday' {
  const idx = weekdayIndex(toVietnamDate(now));
  if (idx === 6) return 'sunday';
  if (idx === 5) return 'saturday';
  return 'weekday';
}

function includesAny(text: string, patterns: readonly string[]): boolean {
  return patterns.some(pattern => text.includes(pattern));
}

function scheduleMatchesDay(schedule: FilterableSchedule, target: 'weekday' | 'saturday' | 'sunday'): boolean {
  const folded = foldVietnamese(schedule.groupVi);
  const monToSat = includesAny(folded, ['thu hai den thu bay', 't2 den t7']);
  const monToFri = includesAny(folded, ['thu hai den thu sau', 't2 den t6']);
  if (target === 'sunday') return schedule.id.endsWith('-sun') || folded.includes('chua nhat');
  if (target === 'saturday') return schedule.id.endsWith('-sat') || folded.includes('thu bay') || monToSat;
  return schedule.id.endsWith('-weekday') || folded.includes('ngay thuong') || monToFri || monToSat;
}

function matchesTimeOfDay(minutes: number, timeOfDay: TimeOfDayFilter): boolean {
  if (timeOfDay === 'morning') return minutes < AFTERNOON_START_MINUTES;
  if (timeOfDay === 'afternoon') return minutes >= AFTERNOON_START_MINUTES && minutes < EVENING_START_MINUTES;
  if (timeOfDay === 'evening') return minutes >= EVENING_START_MINUTES;
  return true;
}

function entryMatchesFilter(schedule: FilterableSchedule, targetDay: DayFilter, language: string): boolean {
  if (targetDay !== 'all' && targetDay !== 'today' && !scheduleMatchesDay(schedule, targetDay)) return false;
  if (language && schedule.language !== language) return false;
  return true;
}

export function matchingTimesForChurch(church: FilterableChurch, filter: ChurchFilter, now: Date): string[] {
  if (church.scheduleStatus !== 'verified') return [];
  const targetDay = filter.day === 'today' ? dayBucket(now) : filter.day;
  const nowMinutes = vietnamMinutesOfDay(now);
  const matched = new Set<number>();
  for (const schedule of church.schedules) {
    if (!entryMatchesFilter(schedule, targetDay, filter.language)) continue;
    for (const raw of schedule.times) {
      const minutes = parseTimeToMinutes(raw);
      if (minutes === null || !matchesTimeOfDay(minutes, filter.timeOfDay)) continue;
      if (filter.day === 'today' && minutes < nowMinutes) continue;
      matched.add(minutes);
    }
  }
  return [...matched].sort((a, b) => a - b).map(minutesToTime);
}

export function matchesPlaceFilter(church: FilterableChurch, place: PlaceFilter): boolean {
  if (place.kind === 'province') return church.provinceVi === place.province;
  if (place.kind === 'ward') return church.wardVi === place.ward && church.provinceVi === place.province;
  if (place.kind === 'diocese') return church.dioceseId === place.dioceseId;
  return true;
}

export function matchesChurchFilter(church: FilterableChurch, filter: ChurchFilter, now: Date): boolean {
  if (!matchesPlaceFilter(church, filter.place)) return false;
  if (filter.kind && church.kind !== filter.kind) return false;
  if (!hasScheduleFilter(filter)) return true;
  return matchingTimesForChurch(church, filter, now).length > 0;
}

export type FilterOptions = {
  readonly nearbyEvening?: boolean;
};

function sortByRealDistance<T extends FilterableChurch>(
  items: readonly T[],
  userCoords: { readonly lat: number; readonly lng: number },
): T[] {
  return [...items].sort((a, b) => {
    const aReal = hasRealCoords(a.coords);
    const bReal = hasRealCoords(b.coords);
    if (aReal && !bReal) return -1;
    if (!aReal && bReal) return 1;
    if (!aReal && !bReal) return 0;
    return distanceBetween(userCoords, a.coords) - distanceBetween(userCoords, b.coords);
  });
}

export function filterAndSortChurches<T extends FilterableChurch>(
  churches: readonly T[],
  filter: ChurchFilter,
  now: Date,
  userCoords?: { readonly lat: number; readonly lng: number } | null,
  options?: FilterOptions,
): T[] {
  const matched = churches.filter(church => matchesChurchFilter(church, filter, now));
  if (!userCoords) return matched;
  if (filter.place.kind === 'nearby') return sortByRealDistance(matched, userCoords);
  if (options?.nearbyEvening && filter.place.kind === 'all') {
    const sorted = sortByRealDistance(matched, userCoords);
    const near = sorted.filter(c => hasRealCoords(c.coords) && distanceBetween(userCoords, c.coords) <= NEARBY_UNKNOWN_RADIUS_KM);
    return near.length > 0 ? near : sorted;
  }
  return matched;
}
