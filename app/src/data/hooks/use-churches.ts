import { useCallback } from 'react';
import { matchesSearch } from '../../logic/search';
import type { Church, ChurchCoverage, ChurchPlace } from '../contracts/churches';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useChurches(): Loadable<readonly Church[]> {
  const { churches } = useRepositories();
  const load = useCallback(() => churches.list(), [churches]);
  return useLoadable(load);
}

export function useChurch(churchId: string): Loadable<Church> {
  const { churches } = useRepositories();
  const load = useCallback(() => churches.getById(churchId), [churches, churchId]);
  return useLoadable(load);
}

export function usePlaces(): Loadable<readonly ChurchPlace[]> {
  const { churches } = useRepositories();
  const load = useCallback(() => churches.listPlaces(), [churches]);
  return useLoadable(load);
}

export function useChurchCoverage(): Loadable<ChurchCoverage> {
  const { churches } = useRepositories();
  const load = useCallback(() => churches.getCoverage(), [churches]);
  return useLoadable(load);
}

export function useChurchSearch(query: string) {
  const { data, status } = useChurches();
  const rows = (data ?? []).filter(item => !query.trim() || matchesSearch([item.nameVi, item.addressVi, item.wardVi, item.provinceVi].join(' '), query));
  return { rows, status };
}

export function usePlaceSearch(query: string) {
  const { data, status } = usePlaces();
  const rows = (data ?? []).filter(item => !query.trim() || matchesSearch([item.nameVi, item.parentVi, ...item.legacyAliases].filter(Boolean).join(' '), query));
  return { rows, status };
}

export function useChurchDirectory(placeId?: string, filter?: string) {
  const places = usePlaces();
  const place = places.data?.find(item => item.id === placeId);
  const coverage = useChurchCoverage();
  const result = useChurches();
  const rows = (result.data ?? []).filter(item => !place || item.wardVi === place.nameVi || item.provinceVi === place.nameVi);
  const filtered = filter === 'sunday' ? rows.filter(item => item.schedules.some(schedule => matchesSearch(schedule.groupVi, 'Chúa Nhật'))) :
    filter === 'evening' ? rows.filter(item => item.schedules.some(schedule => schedule.times.some(time => Number(time.split(':')[0]) >= 16))) : rows;
  return { rows: filtered, place, coverage: coverage.data, status: result.status };
}
