import { useCallback } from 'react';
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
