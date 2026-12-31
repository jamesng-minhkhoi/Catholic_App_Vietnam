import { haptic } from '../../services/haptics';
import { useCallback, useState } from 'react';
import type { SavedData } from '../contracts/saved';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useSaved(): Loadable<SavedData> {
  const { saved } = useRepositories();
  const load = useCallback(() => saved.getSaved(), [saved]);
  return useLoadable(load, saved.subscribe);
}

type WithReadings = SavedData & { readonly readingIds?: readonly string[] };

export function useReadingBookmark(id?: string) {
  const { saved } = useRepositories();
  const snapshot = useSaved();
  const data: WithReadings | null = snapshot.data;
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function toggle() {
    if (!id || busy || !data) return;
    setBusy(true);
    setFailed(false);
    try {
      const latest: WithReadings = await saved.getSaved();
      const ids = latest.readingIds ?? [];
      const readingIds = ids.includes(id) ? ids.filter(key => key !== id) : [...ids, id];
      const next: WithReadings = { ...latest, readingIds };
      await saved.replace(next);
      void haptic('tap');
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return {
    toggle, disabled: busy || !data, failed: failed || snapshot.status === 'error',
    selected: Boolean(id && data?.readingIds?.includes(id)),
  };
}
