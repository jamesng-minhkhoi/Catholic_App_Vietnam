import bibleBooksJson from '../sample/bible-books.json';
import type { BibleBook, BibleBooksData } from '../contracts/bible-books';

const data = bibleBooksJson as unknown as BibleBooksData;

export interface BibleBooksRepository {
  getCatalog(): Promise<BibleBooksData | null>;
  getBook(bookId: string): Promise<BibleBook | null>;
}

export class SampleBibleBooksRepository implements BibleBooksRepository {
  getCatalog(): Promise<BibleBooksData | null> {
    return Promise.resolve(data);
  }

  getBook(bookId: string): Promise<BibleBook | null> {
    return Promise.resolve(data.items.find((book) => book.id === bookId) ?? null);
  }
}
