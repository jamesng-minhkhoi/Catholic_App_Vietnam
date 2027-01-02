import previewSources from '../sample/churches-preview-sources.json';
import sourcesJson from '../sample/sources.json';
import type { SourceItem, SourcesData } from '../contracts/sources';

type RawSource = Omit<SourceItem, 'readAloudAllowed'> & { readAloudAllowed?: unknown };
const data = sourcesJson as unknown as Omit<SourcesData, 'items'> & { items: RawSource[] };
function normalize(source: RawSource): SourceItem {
  return { ...source, readAloudAllowed: source.readAloudAllowed === true };
}

export interface SourcesRepository {
  getData(): Promise<SourcesData>;
  getById(sourceId: string): Promise<SourceItem | null>;
}

export class SampleSourcesRepository implements SourcesRepository {
  private readonly data: SourcesData;
  constructor(preview = false) {
    const items = preview ? [...data.items, ...previewSources as RawSource[]] : data.items;
    this.data = { ...data, items: items.map(normalize) };
  }
  getData(): Promise<SourcesData> {
    return Promise.resolve(this.data);
  }

  getById(sourceId: string): Promise<SourceItem | null> {
    return Promise.resolve(this.data.items.find((source) => source.id === sourceId) ?? null);
  }
}
