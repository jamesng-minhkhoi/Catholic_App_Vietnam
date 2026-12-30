import { useCallback } from 'react';
import type { Prayer } from '../contracts/prayers';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function usePrayers(): Loadable<readonly Prayer[]> {
  const { prayers } = useRepositories();
  const load = useCallback(() => prayers.list(), [prayers]);
  return useLoadable(load);
}

export function usePrayer(prayerId: string): Loadable<Prayer> {
  const { prayers } = useRepositories();
  const load = useCallback(() => prayers.getById(prayerId), [prayers, prayerId]);
  return useLoadable(load);
}
