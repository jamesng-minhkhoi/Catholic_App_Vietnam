import { useCallback } from 'react';
import type { Diocese } from '../contracts/dioceses';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useDioceses(): Loadable<readonly Diocese[]> {
  const { dioceses } = useRepositories();
  const load = useCallback(() => dioceses.list(), [dioceses]);
  return useLoadable(load);
}

export function useDiocese(dioceseId: string): Loadable<Diocese> {
  const { dioceses } = useRepositories();
  const load = useCallback(() => dioceses.getById(dioceseId), [dioceses, dioceseId]);
  return useLoadable(load);
}
