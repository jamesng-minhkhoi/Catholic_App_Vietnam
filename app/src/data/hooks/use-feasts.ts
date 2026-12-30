import { useCallback } from 'react';
import type { Feast } from '../contracts/feasts';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useFeasts(year: number): Loadable<readonly Feast[]> {
  const { feasts } = useRepositories();
  const load = useCallback(() => feasts.listByYear(year), [feasts, year]);
  return useLoadable(load);
}

export function useFeastByDate(date: string): Loadable<Feast> {
  const { feasts } = useRepositories();
  const load = useCallback(() => feasts.getByDate(date), [feasts, date]);
  return useLoadable(load);
}
