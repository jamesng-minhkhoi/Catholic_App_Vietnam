import sourcesJson from '../sample/sources.json';
import type { SourceItem, SourcesData } from '../contracts/sources';

const data = sourcesJson as unknown as SourcesData;

export interface SourcesRepository {
  getData(): Promise<SourcesData>;
  getById(sourceId: string): Promise<SourceItem | null>;
}

export class SampleSourcesRepository implements SourcesRepository {
  getData(): Promise<SourcesData> {
    return Promise.resolve(data);
  }

  getById(sourceId: string): Promise<SourceItem | null> {
    return Promise.resolve(data.items.find((source) => source.id === sourceId) ?? null);
  }
}
