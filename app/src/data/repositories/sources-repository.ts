import previewSources from '../sample/churches-preview-sources.json';
import sourcesJson from '../sample/sources.json';
import type { SourceItem, SourcesData } from '../contracts/sources';

const data = sourcesJson as unknown as SourcesData;

export interface SourcesRepository {
  getData(): Promise<SourcesData>;
  getById(sourceId: string): Promise<SourceItem | null>;
}

export class SampleSourcesRepository implements SourcesRepository {
  private readonly data: SourcesData;
  constructor(preview = false) {
    this.data = preview ? { ...data, items: [...data.items, ...previewSources as SourceItem[]] } : data;
  }
  getData(): Promise<SourcesData> {
    return Promise.resolve(this.data);
  }

  getById(sourceId: string): Promise<SourceItem | null> {
    return Promise.resolve(this.data.items.find((source) => source.id === sourceId) ?? null);
  }
}
