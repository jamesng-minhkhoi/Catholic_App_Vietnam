import downloadsJson from '../sample/downloads.json';
import type { DownloadPack, DownloadsData } from '../contracts/downloads';

const data = downloadsJson as unknown as DownloadsData;

export interface DownloadsRepository {
  getDownloads(): Promise<DownloadsData | null>;
  getPack(packId: string): Promise<DownloadPack | null>;
}

export class SampleDownloadsRepository implements DownloadsRepository {
  getDownloads(): Promise<DownloadsData | null> {
    return Promise.resolve(data);
  }

  getPack(packId: string): Promise<DownloadPack | null> {
    return Promise.resolve(data.items.find((pack) => pack.id === packId) ?? null);
  }
}
