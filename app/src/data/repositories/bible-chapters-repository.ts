import bibleChaptersJson from '../sample/bible-chapters.json';
import type { BibleChapter, BibleChaptersData, BibleVerse } from '../contracts/bible-chapters';
import { matchesSearch } from '../../logic/search';

const data = bibleChaptersJson as unknown as BibleChaptersData;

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
