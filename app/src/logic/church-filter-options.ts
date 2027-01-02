import {
  NEARBY_UNKNOWN_RADIUS_KM,
  matchesChurchFilter,
  matchesPlaceFilter,
  type ChurchFilter,
  type FilterableChurch,
  type FilterKey,
  type PlaceFilter,
} from './church-filter';
import { formatWard, hasRealCoords, provinceSortKey } from './church-format';
import { distanceBetween } from './church-search';

export type WardOption = {
  readonly key: string;
  readonly ward: string;
  readonly displayWard: string;
  readonly province: string;
};

export function activeFilterKeys(filter: ChurchFilter): FilterKey[] {
  const keys: FilterKey[] = [];
  if (filter.place.kind !== 'all') keys.push('place');
  if (filter.day !== 'all') keys.push('day');
  if (filter.timeOfDay !== 'all') keys.push('timeOfDay');
  if (filter.language) keys.push('language');
  if (filter.kind) keys.push('kind');
  return keys;
}

export function clearFilterKey(filter: ChurchFilter, key: FilterKey): ChurchFilter {
  if (key === 'place') return { ...filter, place: { kind: 'all' } };
  if (key === 'day') return { ...filter, day: 'all' };
  if (key === 'timeOfDay') return { ...filter, timeOfDay: 'all' };
  if (key === 'language') return { ...filter, language: '' };
  return { ...filter, kind: '' };
}

export function unknownChurchesInScope<T extends FilterableChurch>(
  churches: readonly T[],
  place: PlaceFilter,
  userCoords?: { readonly lat: number; readonly lng: number } | null,
): T[] {
  return churches.filter(church => {
    if (church.scheduleStatus === 'verified') return false;
    if (userCoords) {
      return hasRealCoords(church.coords) && distanceBetween(userCoords, church.coords) <= NEARBY_UNKNOWN_RADIUS_KM;
    }
    return matchesPlaceFilter(church, place);
  });
}

export function findDroppableFilter(
  churches: readonly FilterableChurch[],
  filter: ChurchFilter,
  now: Date,
): FilterKey | null {
  const priority: readonly FilterKey[] = ['language', 'timeOfDay', 'day', 'kind', 'place'];
  const active = new Set(activeFilterKeys(filter));
  for (const key of priority) {
    if (!active.has(key)) continue;
    const candidate = clearFilterKey(filter, key);
    if (churches.some(church => matchesChurchFilter(church, candidate, now))) return key;
  }
  return null;
}

export function availableProvinces(churches: readonly FilterableChurch[]): string[] {
  return [...new Set(churches.map(c => c.provinceVi).filter(Boolean))]
    .sort((a, b) => provinceSortKey(a).localeCompare(provinceSortKey(b), 'vi'));
}

export function sortProvincesForPicker(provinces: readonly string[], pinnedProvince: string | null): string[] {
  const sorted = [...provinces].sort((a, b) => provinceSortKey(a).localeCompare(provinceSortKey(b), 'vi'));
  if (!pinnedProvince || !sorted.includes(pinnedProvince)) return sorted;
  return [pinnedProvince, ...sorted.filter(item => item !== pinnedProvince)];
}

export function availableWards(churches: readonly FilterableChurch[]): WardOption[] {
  const seen = new Map<string, WardOption>();
  for (const church of churches) {
    if (!church.wardVi || !church.provinceVi) continue;
    const key = `${church.provinceVi}::${church.wardVi}`;
    if (!seen.has(key)) {
      seen.set(key, { key, ward: church.wardVi, displayWard: formatWard(church.wardVi, church.addressVi), province: church.provinceVi });
    }
  }
  return [...seen.values()].sort((a, b) => a.ward.localeCompare(b.ward, 'vi') || a.province.localeCompare(b.province, 'vi'));
}

export function availableDioceseIds(churches: readonly FilterableChurch[]): string[] {
  return [...new Set(churches.map(c => c.dioceseId).filter(Boolean))];
}

export function availableLanguages(churches: readonly FilterableChurch[]): string[] {
  const found = new Set<string>();
  for (const church of churches) {
    if (church.scheduleStatus !== 'verified') continue;
    for (const schedule of church.schedules) {
      if (schedule.language) found.add(schedule.language);
    }
  }
  return [...found].sort((a, b) => a.localeCompare(b, 'vi'));
}

export function availableKinds(churches: readonly FilterableChurch[]): string[] {
  return [...new Set(churches.map(c => c.kind).filter((k): k is string => Boolean(k)))].sort((a, b) => a.localeCompare(b, 'vi'));
}

export function placeFilterFromPlace(place: { readonly nameVi: string; readonly parentVi: string | null }): PlaceFilter {
  if (place.parentVi) return { kind: 'ward', ward: place.nameVi, province: place.parentVi };
  return { kind: 'province', province: place.nameVi };
}
