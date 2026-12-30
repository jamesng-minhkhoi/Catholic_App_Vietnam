import { useCallback } from 'react';
import type { DownloadPack, DownloadsData } from '../contracts/downloads';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useDownloads(): Loadable<DownloadsData> {
  const { downloads } = useRepositories();
  const load = useCallback(() => downloads.getDownloads(), [downloads]);
  return useLoadable(load);
}

export function useDownloadPack(packId: string): Loadable<DownloadPack> {
  const { downloads } = useRepositories();
  const load = useCallback(() => downloads.getPack(packId), [downloads, packId]);
  return useLoadable(load);
}
