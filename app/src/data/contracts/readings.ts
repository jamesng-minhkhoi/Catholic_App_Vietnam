export type ReadingKind = 'first_reading' | 'responsorial_psalm' | 'second_reading' | 'gospel';

export type ReadingVerse = {
  readonly number: string;
  readonly text: string;
  readonly highlighted?: boolean;
};

export type ReadingParagraph = {
  readonly verses: readonly ReadingVerse[];
};

export type ReadingItem = {
  readonly id: string;
  readonly sample: true;
  readonly order: number;
  readonly kind: ReadingKind;
  readonly labelVi: string;
  readonly reference: string;
  readonly chapterDropCap: string | null;
  readonly textAvailable: boolean;
  readonly missingReasonVi?: string;
  readonly missingReasonEn?: string;
  readonly paragraphs: readonly ReadingParagraph[];
};

export type ReadingSet = {
  readonly id: string;
  readonly sample: true;
  readonly testCase?: string;
  readonly date: string;
  readonly sourceId: string;
  readonly copyAllowed: boolean;
  readonly items: readonly ReadingItem[];
};

export type ReadingsData = {
  readonly schema: 'readings.v1';
  readonly sample: true;
  readonly note: string;
  readonly sets: readonly ReadingSet[];
};
