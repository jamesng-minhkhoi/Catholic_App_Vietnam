import { useCallback } from 'react';
import { useBibleMark, useBibleReadingPosition, useSaved } from './use-saved';
import type { SavedData } from '../contracts/saved';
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

function readerVerses(data: BibleChapter | null, saved: SavedData | null, verse: string | undefined) {
  if (!data?.textAvailable) return [];
  return data.verses.map(item => ({ ...item, marked: saved?.bible.some(entry => entry.kind === 'highlight' &&
    entry.bookId === data.bookId && entry.chapter === data.chapter && entry.verseRange === String(item.number)), chosen: String(item.number) === verse }));
}

export function useBibleReaderData(book: string, chapter: number, verse?: string) {
  const catalog = useBibleBooks();
  const result = useBibleChapter(book, chapter);
  const metadata = catalog.data?.items.find(item => item.id === book);
  const data = result.data;
  const bookmark = useBibleMark(book, chapter, 'chapter', metadata ? `${metadata.nameVi} ${chapter}` : '');
  const saved = useSaved();
  const verses = readerVerses(data, saved.data, verse);
  const selected = verses.find(item => item.chosen)?.number ?? verses[0]?.number;
  const position = useBibleReadingPosition(book, metadata?.nameVi, chapter, selected);
  return { metadata, data, bookmark, position, verses, loading: result.status === 'loading' || catalog.status === 'loading',
    failed: bookmark.failed || position.failed };
}
