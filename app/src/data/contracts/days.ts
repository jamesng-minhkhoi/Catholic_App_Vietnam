export type DayRank = 'octave_day' | 'solemnity' | 'feast' | 'memorial' | 'optional_memorial';
export type DaySeason = 'christmas' | 'lent' | 'easter' | 'ordinary' | 'advent';
export type VestmentColor = 'white' | 'red' | 'green' | 'purple' | 'rose' | 'black';

export type DayRecord = {
  readonly id: string;
  readonly sample: true;
  readonly testCase?: string;
  readonly date: string;
  readonly weekdayVi: string;
  readonly weekdayShortVi: string;
  readonly dayOfMonth: number;
  readonly month: number;
  readonly year: number;
  readonly civilDateLabelVi: string;
  readonly lunarDateLabelVi: string | null;
  readonly titleVi: string | null;
  readonly titleEn: string | null;
  readonly subtitleVi: string | null;
  readonly optionalSaintVi?: string;
  readonly rank: DayRank | null;
  readonly rankLabelVi: string | null;
  readonly season: DaySeason | null;
  readonly vestmentColor: VestmentColor | null;
  readonly vestmentLabelVi: string | null;
  readonly obligation: boolean | null;
  readonly isGreatFeast: boolean;
  readonly thumbAsset: string | null;
  readonly wideAsset?: string | null;
  readonly heroAsset: string | null;
  readonly readingSetId: string | null;
  readonly sourceId: string;
  readonly hasData: boolean;
  readonly missingMessageVi?: string;
  readonly missingMessageEn?: string;
  readonly check: 'check';
};

export type DaysData = {
  readonly schema: 'days.v1';
  readonly sample: true;
  readonly note: string;
  readonly items: readonly DayRecord[];
};
