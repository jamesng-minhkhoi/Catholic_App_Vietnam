import { useCallback, useEffect, useRef, useState } from 'react';
import type { Note } from '../contracts/notes';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useNotes(): Loadable<readonly Note[]> {
  const { notes } = useRepositories();
  const load = useCallback(() => notes.list(), [notes]);
  return useLoadable(load, notes.subscribe);
}

export function useNoteSearch(query: string): Loadable<readonly Note[]> {
  const { notes } = useRepositories();
  const load = useCallback(() => notes.search(query), [notes, query]);
  return useLoadable(load, notes.subscribe);
}

export function useNoteEditor(id: string, draft?: Pick<Note, 'bookId' | 'chapter' | 'verseRange' | 'referenceVi'>) {
  const { notes } = useRepositories();
  const load = useCallback(() => notes.getById(id), [notes, id]);
  const result = useLoadable(load);
  const [body, setBody] = useState('');
  const [failed, setFailed] = useState(false);
  const seeded = useRef(false);
  const pending = useRef<Promise<boolean>>(Promise.resolve(true));
  const initial = useRef<Note | null>(null);
  useEffect(() => {
    if (!seeded.current && result.status === 'ready') {
      initial.current = result.data;
      setBody(result.data.body);
      seeded.current = true;
    }
  }, [result.data, result.status]);
  function edit(text: string) {
    setBody(text);
    const old = initial.current;
    if (!old && !draft) return;
    const now = new Date().toISOString();
    const next = { ...draft, ...old, id, sample: true as const, body: text, createdAt: old?.createdAt ?? now, updatedAt: now } as Note;
    initial.current = next;
    setFailed(false);
    pending.current = notes.save(next).then(() => true, () => { setFailed(true); return false; });
  }
  async function settle() { return pending.current; }
  return { body, edit, failed, settle, status: result.status, reference: result.data?.referenceVi ?? draft?.referenceVi };
}
