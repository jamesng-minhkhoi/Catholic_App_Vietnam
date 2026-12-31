import { useCallback } from 'react';
import type { SavedData } from '../contracts/saved';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useSaved(): Loadable<SavedData> {
  const { saved } = useRepositories();
  const load = useCallback(() => saved.getSaved(), [saved]);
  return useLoadable(load, saved.subscribe);
}
