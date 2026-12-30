export type PrayerTimeOfDay = 'morning' | 'evening' | 'any';

export type PrayerBlock = {
  readonly speaker: string | null;
  readonly text: string;
};

export type Prayer = {
  readonly id: string;
  readonly sample: true;
  readonly testCase?: string;
  readonly titleVi: string;
  readonly collectionVi: string;
  readonly timeOfDay: PrayerTimeOfDay;
  readonly featuredLabelVi: string | null;
  readonly sourceId: string;
  readonly textAvailable: boolean;
  readonly missingReasonVi?: string;
  readonly missingReasonEn?: string;
  readonly blocks: readonly PrayerBlock[];
  readonly check: 'check';
};

export type PrayersData = {
  readonly schema: 'prayers.v1';
  readonly sample: true;
  readonly note: string;
  readonly items: readonly Prayer[];
};
