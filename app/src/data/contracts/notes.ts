export type Note = {
  readonly id: string;
  readonly sample: true;
  readonly testCase?: string;
  readonly bookId: string;
  readonly chapter: number;
  readonly verseRange: string;
  readonly referenceVi: string;
  readonly body: string;
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type NotesData = {
  readonly schema: 'notes.v1';
  readonly sample: true;
  readonly note: string;
  readonly items: readonly Note[];
};
