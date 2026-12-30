export type HourOfficeKey = 'lauds' | 'daytime' | 'vespers' | 'compline' | 'readings';

export type HourPart = {
  readonly index: number;
  readonly sample: true;
  readonly titleVi: string;
  readonly text: string;
};

export type HourOffice = {
  readonly id: string;
  readonly sample: true;
  readonly testCase?: string;
  readonly office: HourOfficeKey;
  readonly titleVi: string;
  readonly timeLabelVi: string;
  readonly featuredLabelVi: string | null;
  readonly isCurrent: boolean;
  readonly alwaysDark: boolean;
  readonly sourceId: string;
  readonly textAvailable: boolean;
  readonly missingReasonVi?: string;
  readonly missingReasonEn?: string;
  readonly parts: readonly HourPart[];
};

export type HoursData = {
  readonly schema: 'hours.v1';
  readonly sample: true;
  readonly date: string;
  readonly weekdayVi: string;
  readonly note: string;
  readonly items: readonly HourOffice[];
};
