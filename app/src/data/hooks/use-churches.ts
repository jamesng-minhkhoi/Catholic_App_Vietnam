import { useCallback } from 'react';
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
