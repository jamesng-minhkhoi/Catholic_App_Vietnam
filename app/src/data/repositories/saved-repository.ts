import { createMemoryStorage, type Storage } from '../../services/storage';
import savedJson from '../sample/saved.json';
import { createChanges } from './changes';
import type { Subscribe } from './changes';
import type { SavedData } from '../contracts/saved';

const initial = savedJson as unknown as SavedData;

function bookmarkIds(key: string, ids: unknown) {
  return Array.isArray(ids) && ids.every(id => typeof id === 'string') ? { [key]: ids } : {};
}

export interface SavedRepository {
  readonly subscribe: Subscribe;
  getSaved(): Promise<SavedData>;
  replace(next: SavedData): Promise<SavedData>;
}

export class SampleSavedRepository implements SavedRepository {
  private readonly changes = createChanges();
  readonly subscribe = this.changes.subscribe;
  private state?: SavedData;

  constructor(private readonly storage: Storage = createMemoryStorage()) {}

  async getSaved(): Promise<SavedData> {
    if (this.state) return this.state;
    const raw = await this.storage.getItem('bookmarks');
    try {
      const { readingIds, dayIds, bible } = JSON.parse(raw ?? '{}');
      return { ...initial, ...bookmarkIds('readingIds', readingIds), ...bookmarkIds('dayIds', dayIds), ...(Array.isArray(bible) ? { bible } : {}) };
    } catch {
      return initial;
    }
  }

  async replace(next: SavedData): Promise<SavedData> {
    const { readingIds, dayIds, bible } = next;
    await this.storage.setItem('bookmarks', JSON.stringify({ readingIds, dayIds, bible }));
    this.state = next;
    this.changes.notify();
    return next;
  }
}
