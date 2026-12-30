export type BibleTestament = 'OT' | 'NT';

export type BibleBook = {
  readonly id: string;
  readonly sample: true;
  readonly testament: BibleTestament;
  readonly order: number;
  readonly nameVi: string;
  readonly abbr: string;
  readonly chapters: number;
  readonly drawnOnBoard: boolean;
  readonly downloaded: boolean;
  readonly sizeMb: number;
  readonly verifyStatus: 'check';
};

export type BibleBooksData = {
  readonly schema: 'bible-books.v1';
  readonly sample: true;
  readonly canon: 'catholic_73';
  readonly oldTestamentCount: number;
  readonly newTestamentCount: number;
  readonly note: string;
  readonly items: readonly BibleBook[];
};
