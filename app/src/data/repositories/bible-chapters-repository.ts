import bibleChaptersJson from '../sample/bible-chapters.json';
import bibleBooksJson from '../sample/bible-books.json';
import type { BibleBooksData } from '../contracts/bible-books';
import { parseBibleReference } from '../../logic/bible-reference';
import type { BibleChapter, BibleChaptersData, BibleVerse } from '../contracts/bible-chapters';
import { foldVietnamese, matchesSearch } from '../../logic/search';

const data = bibleChaptersJson as unknown as BibleChaptersData;
const books = (bibleBooksJson as unknown as BibleBooksData).items;

function referenceHits(query: string): readonly BibleSearchHit[] | null {
  const reference = parseBibleReference(query);
  if (!reference) return null;
  const name = foldVietnamese(reference.book);
  const book = books.find(item => [item.nameVi, item.abbr, item.id].some(alias => foldVietnamese(alias) === name));
  if (!book) return [];
  const chapter = data.items.find(item => item.bookId === book.id && item.chapter === reference.chapter);
  if (!chapter?.textAvailable) return [];
  const start = reference.verseStart ?? 1;
  const end = reference.verseEnd ?? Number.MAX_SAFE_INTEGER;
  return chapter.verses.filter(verse => verse.number >= start && verse.number <= end).map(verse => ({ chapter, verse }));
}

export type BibleSearchHit = {
  readonly chapter: BibleChapter;
  readonly verse: BibleVerse;
};

export interface BibleChaptersRepository {
  getChapter(bookId: string, chapter: number): Promise<BibleChapter | null>;
  search(query: string): Promise<readonly BibleSearchHit[]>;
}

export class SampleBibleChaptersRepository implements BibleChaptersRepository {
  getChapter(bookId: string, chapter: number): Promise<BibleChapter | null> {
    const found = data.items.find((item) => item.bookId === bookId && item.chapter === chapter) ?? null;
    return Promise.resolve(found);
  }

  search(query: string): Promise<readonly BibleSearchHit[]> {
    const reference = referenceHits(query);
    if (reference) return Promise.resolve(reference);
    const hits: BibleSearchHit[] = [];
    for (const chapter of data.items) {
      if (!chapter.textAvailable) continue;
      for (const verse of chapter.verses) {
        if (matchesSearch(verse.text, query)) hits.push({ chapter, verse });
      }
    }
    return Promise.resolve(hits);
  }
}
