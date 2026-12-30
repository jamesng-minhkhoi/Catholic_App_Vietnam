import { useCallback } from 'react';
import type { SourceItem, SourcesData } from '../contracts/sources';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useSources(): Loadable<SourcesData> {
  const { sources } = useRepositories();
  const load = useCallback(() => sources.getData(), [sources]);
  return useLoadable(load);
}

export function useSource(sourceId: string): Loadable<SourceItem> {
  const { sources } = useRepositories();
  const load = useCallback(() => sources.getById(sourceId), [sources, sourceId]);
  return useLoadable(load);
}
