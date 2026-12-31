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

export function useReadingBookmark(id?: string, field: 'readingIds' | 'dayIds' = 'readingIds') {
  const { saved } = useRepositories();
  const snapshot = useSaved();
  const data: SavedData | null = snapshot.data;
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function toggle() {
    if (!id || busy || !data) return;
    setBusy(true);
    setFailed(false);
    try {
      const latest: SavedData = await saved.getSaved();
      const ids = latest[field] ?? [];
      const readingIds = ids.includes(id) ? ids.filter(key => key !== id) : [...ids, id];
      const next: SavedData = { ...latest, [field]: readingIds };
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
    selected: Boolean(id && data?.[field]?.includes(id)),
  };
}

export function useBibleMark(bookId: string, chapter: number, verseRange: string, reference: string) {
  const { saved } = useRepositories();
  const snapshot = useSaved();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const match = (item: SavedData['bible'][number], kind: 'bookmark' | 'highlight') =>
    item.kind === kind && item.bookId === bookId && item.chapter === chapter && item.verseRange === verseRange;
  async function toggle(kind: 'bookmark' | 'highlight', label: string) {
    if (busy || !snapshot.data || !bookId || !reference || !Number.isInteger(chapter) || chapter < 1) return;
    setBusy(true);
    setFailed(false);
    try {
      const latest = await saved.getSaved();
      const exists = latest.bible.some(item => match(item, kind));
      const item = { id: [kind, bookId, chapter, verseRange].join(':'), sample: true as const, kind,
        bookId, chapter, verseRange, referenceVi: reference, statusLabelVi: label, savedOn: new Date().toISOString(), removedFromPack: false };
      const bible = exists ? latest.bible.filter(value => !match(value, kind)) : [...latest.bible, item];
      await saved.replace({ ...latest, bible });
    } catch { setFailed(true); } finally { setBusy(false); }
  }
  return { toggle, busy, failed, saved: Boolean(snapshot.data?.bible.some(item => match(item, 'bookmark'))),
    highlighted: Boolean(snapshot.data?.bible.some(item => match(item, 'highlight'))) };
}
