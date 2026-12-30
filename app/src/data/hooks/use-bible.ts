import { useCallback } from 'react';
import type { BibleBooksData } from '../contracts/bible-books';
import type { BibleChapter } from '../contracts/bible-chapters';
import type { BibleSearchHit } from '../repositories/bible-chapters-repository';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useBibleBooks(): Loadable<BibleBooksData> {
  const { bibleBooks } = useRepositories();
  const load = useCallback(() => bibleBooks.getCatalog(), [bibleBooks]);
  return useLoadable(load);
}

export function useBibleChapter(bookId: string, chapter: number): Loadable<BibleChapter> {
  const { bibleChapters } = useRepositories();
  const load = useCallback(() => bibleChapters.getChapter(bookId, chapter), [bibleChapters, bookId, chapter]);
  return useLoadable(load);
}

export function useBibleSearch(query: string): Loadable<readonly BibleSearchHit[]> {
  const { bibleChapters } = useRepositories();
  const load = useCallback(() => bibleChapters.search(query), [bibleChapters, query]);
  return useLoadable(load);
}
