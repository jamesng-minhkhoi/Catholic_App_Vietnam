export type FeastRank = 'solemnity' | 'feast' | 'memorial' | 'optional_memorial';

export type Feast = {
  readonly id: string;
  readonly sample: true;
  readonly testCase?: string;
  readonly date: string;
  readonly month: number;
  readonly dayOfMonth: number;
  readonly weekdayShortVi: string;
  readonly nameVi: string;
  readonly nameEn: string;
  readonly searchAliases: readonly string[];
  readonly rank: FeastRank;
  readonly isGreatFeast: boolean;
  readonly vestmentColor: string;
  readonly vestmentLabelVi: string;
  readonly thumbAsset: string | null;
  readonly wideAsset: string | null;
  readonly sourceId: string;
  readonly check: 'check';
};

export type FeastsData = {
  readonly schema: 'feasts.v1';
  readonly sample: true;
  readonly year: number;
  readonly note: string;
  readonly items: readonly Feast[];
};
