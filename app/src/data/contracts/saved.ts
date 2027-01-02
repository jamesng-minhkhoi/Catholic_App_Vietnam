export type ReadingPosition = {
  readonly sample: true;
  readonly bookId: string;
  readonly bookNameVi: string;
  readonly chapter: number;
  readonly verse: number;
  readonly labelVi: string;
  readonly updatedAt: string;
};

export type SavedBibleKind = 'highlight' | 'note' | 'bookmark';

export type SavedBibleItem = {
  readonly id: string;
  readonly sample: true;
  readonly kind: SavedBibleKind;
  readonly noteId?: string;
  readonly bookId: string;
  readonly chapter: number;
  readonly verseRange: string;
  readonly referenceVi: string;
  readonly statusLabelVi: string;
  readonly savedOn: string;
  readonly removedFromPack: boolean;
};

export type SavedPrayerKind = 'hour' | 'prayer';

export type SavedPrayerItem = {
  readonly id: string;
  readonly sample: true;
  readonly testCase?: string;
  readonly kind: SavedPrayerKind;
  readonly targetId: string;
  readonly titleVi: string;
  readonly subtitleVi: string;
  readonly savedOn: string;
  readonly removedFromPack: boolean;
};

export type SavedChurchItem = {
  readonly id: string;
  readonly sample: true;
  readonly churchId: string;
  readonly nameVi: string;
  readonly addressVi: string;
  readonly patronAvatarAsset: string | null;
  readonly savedOn: string;
  readonly removedFromPack: boolean;
};

export type RecentHistoryItem = {
  readonly id: string;
  readonly sample: true;
  readonly kind: 'bible' | 'reading';
  readonly route: string;
  readonly titleVi: string;
  readonly openedAt: string;
};

export type SavedData = {
  readonly homeChurchId?: string | null;
  readonly hourProgress?: Readonly<Record<string, { readonly index: number; readonly completed: boolean }>>;
  readonly readingIds?: readonly string[];
  readonly dayIds?: readonly string[];
  readonly schema: 'saved.v1';
  readonly sample: true;
  readonly note: string;
  readonly readingPosition: ReadingPosition | null;
  readonly bible: readonly SavedBibleItem[];
  readonly prayers: readonly SavedPrayerItem[];
  readonly churches: readonly SavedChurchItem[];
  readonly recentHistory: readonly RecentHistoryItem[];
};
