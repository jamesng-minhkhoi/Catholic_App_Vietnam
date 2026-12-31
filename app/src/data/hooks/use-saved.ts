import { haptic } from '../../services/haptics';
import { useCallback, useEffect, useState } from 'react';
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
      await saved.update(latest => {
        const ids = latest[field] ?? [];
        const next = ids.includes(id) ? ids.filter(key => key !== id) : [...ids, id];
        return { ...latest, [field]: next };
      });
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
      await saved.update(latest => {
        const exists = latest.bible.some(item => match(item, kind));
        const item = { id: [kind, bookId, chapter, verseRange].join(':'), sample: true as const, kind,
          bookId, chapter, verseRange, referenceVi: reference, statusLabelVi: label, savedOn: new Date().toISOString(), removedFromPack: false };
        const bible = exists ? latest.bible.filter(value => !match(value, kind)) : [...latest.bible, item];
        return { ...latest, bible };
      });
    } catch { setFailed(true); } finally { setBusy(false); }
  }
  return { toggle, busy, failed, saved: Boolean(snapshot.data?.bible.some(item => match(item, 'bookmark'))),
    highlighted: Boolean(snapshot.data?.bible.some(item => match(item, 'highlight'))) };
}

export function useBibleReadingPosition(bookId: string, title: string | undefined, chapter: number, verse: number | undefined) {
  const { saved } = useRepositories();
  const [failed, setFailed] = useState(false);
  const record = useCallback(async (number: number) => {
    if (!bookId || !title || !Number.isInteger(chapter) || chapter < 1 || !Number.isInteger(number) || number < 1) return;
    try {
      await saved.update(previous => ({ ...previous, readingPosition: { sample: true, bookId, bookNameVi: title,
        chapter, verse: number, labelVi: `${title} ${chapter},${number}`, updatedAt: new Date().toISOString() } }));
      setFailed(false);
    } catch { setFailed(true); }
  }, [saved, bookId, title, chapter]);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => { if (active && verse !== undefined) return record(verse); });
    return () => { active = false; };
  }, [record, verse]);
  return { record, failed };
}
