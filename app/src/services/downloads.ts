export type DownloadPackStatus = 'idle' | 'downloading' | 'waiting_wifi' | 'done' | 'failed' | 'out_of_date';

export type DownloadProgress = {
  readonly packId: string;
  readonly status: DownloadPackStatus;
  readonly progress: number;
  readonly bytesDownloaded?: number;
  readonly totalBytes?: number;
  readonly message?: string;
};

export interface DownloadService {
  list(): Promise<readonly DownloadProgress[]>;
  start(packId: string): Promise<void>;
  stop(packId: string): Promise<void>;
  retry(packId: string): Promise<void>;
}
