export type DownloadPackStatus = 'done' | 'downloading' | 'waiting_wifi' | 'failed' | 'out_of_date';

export type DownloadPack = {
  readonly id: string;
  readonly sample: true;
  readonly testCase?: string;
  readonly titleVi: string;
  readonly subtitleVi: string;
  readonly sizeMb: number;
  readonly status: DownloadPackStatus;
  readonly progress: number;
  readonly version: string;
  readonly coverageEnd: string | null;
  readonly updatedOn: string | null;
  readonly sha256: string;
};

export type DownloadsData = {
  readonly schema: 'downloads.v1';
  readonly sample: true;
  readonly totalInstalledMb: number;
  readonly wifiOnly: boolean;
  readonly note: string;
  readonly items: readonly DownloadPack[];
};
