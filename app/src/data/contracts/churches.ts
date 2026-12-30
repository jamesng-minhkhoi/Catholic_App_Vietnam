export type ChurchCoordinates = {
  readonly lat: number;
  readonly lng: number;
  readonly sample: true;
};

export type ChurchPlace = {
  readonly id: string;
  readonly sample: true;
  readonly nameVi: string;
  readonly parentVi: string | null;
  readonly legacyAliases: readonly string[];
  readonly recent: boolean;
};

export type ChurchSchedule = {
  readonly id: string;
  readonly sample: true;
  readonly groupVi: string;
  readonly times: readonly string[];
};

export type Church = {
  readonly id: string;
  readonly sample: true;
  readonly timesAreSample?: boolean;
  readonly testCase?: string;
  readonly nameVi: string;
  readonly patronVi: string | null;
  readonly addressVi: string;
  readonly wardVi: string;
  readonly provinceVi: string;
  readonly dioceseId: string;
  readonly phone: string | null;
  readonly photoAsset: string | null;
  readonly patronAvatarAsset: string | null;
  readonly distanceKm: number;
  readonly distanceLabelVi: string;
  readonly coords: ChurchCoordinates;
  readonly timezone: string;
  readonly scheduleStatus: 'verified' | 'missing' | 'stale';
  readonly verifiedOn: string | null;
  readonly verifiedLabelVi: string;
  readonly nextMassTime: string | null;
  readonly nextMassIsUrgent: boolean;
  readonly schedules: readonly ChurchSchedule[];
  readonly sourceId: string;
};

export type ChurchCoverage = {
  readonly sample: true;
  readonly coveredAreasVi: readonly string[];
  readonly noticeVi: string;
};

export type ChurchesData = {
  readonly schema: 'churches.v1';
  readonly sample: true;
  readonly note: string;
  readonly coverage: ChurchCoverage;
  readonly places: readonly ChurchPlace[];
  readonly items: readonly Church[];
};
