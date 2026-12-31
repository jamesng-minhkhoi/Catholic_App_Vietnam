import { openWeb, webUrl } from '../../services/links';
import { useCallback, useState } from 'react';
import type { SourceItem, SourcesData } from '../contracts/sources';
import { useRepositories, useNetwork } from '../provider';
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

export function useSourcePage(id: string) {
  const { data, status } = useSource(id);
  const network = useNetwork();
  const [error, set] = useState<'needNetwork' | 'actionFailed'>();
  const url = data?.url && webUrl(data.url);
  async function open() {
    if (!url) return;
    set(undefined);
    try {
      if (await network.getStatus() === 'offline') set('needNetwork');
      else await openWeb(url);
    } catch {
      set('actionFailed');
    }
  }
  return { data, status, url, open, error };
}
