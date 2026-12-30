export type BibleVerse = {
  readonly id: string;
  readonly sample: true;
  readonly number: number;
  readonly text: string;
  readonly highlighted?: boolean;
};

export type BibleChapter = {
  readonly id: string;
  readonly sample: true;
  readonly testCase?: string;
  readonly bookId: string;
  readonly bookNameVi: string;
  readonly chapter: number;
  readonly subtitleVi: string;
  readonly sourceId: string;
  readonly textAvailable: boolean;
  readonly missingReasonVi?: string;
  readonly missingReasonEn?: string;
  readonly verses: readonly BibleVerse[];
};

export type BibleChaptersData = {
  readonly schema: 'bible-chapters.v1';
  readonly sample: true;
  readonly editionId: string;
  readonly copyAllowed: boolean;
  readonly note: string;
  readonly items: readonly BibleChapter[];
};
