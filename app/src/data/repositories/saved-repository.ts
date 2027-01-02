import { createMemoryStorage, type Storage } from '../../services/storage';
import savedJson from '../sample/saved.json';
import { createChanges } from './changes';
import type { Subscribe } from './changes';
import type { SavedData } from '../contracts/saved';

const initial = savedJson as unknown as SavedData;

function bookmarkIds(key: string, ids: unknown) {
  return Array.isArray(ids) && ids.every(id => typeof id === 'string') ? { [key]: ids } : {};
}

function arrayField<K extends 'bible' | 'prayers' | 'churches' | 'recentHistory'>(key: K, value: Partial<SavedData>[K]) {
  return Array.isArray(value) ? { [key]: value } : {};
}

function validHourProgress(value: SavedData['hourProgress']) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([key, item]) => /^\d{4}-\d{2}-\d{2}:(lauds|daytime|vespers|compline|readings)$/.test(key) &&
    item && Number.isInteger(item.index) && item.index >= 0 && typeof item.completed === 'boolean'));
}

function hydrate(persisted: Partial<SavedData>): SavedData {
  return { ...initial, homeChurchId: typeof persisted.homeChurchId === 'string' ? persisted.homeChurchId : null, ...bookmarkIds('readingIds', persisted.readingIds), ...bookmarkIds('dayIds', persisted.dayIds),
    ...arrayField('bible', persisted.bible), ...arrayField('prayers', persisted.prayers),
    ...arrayField('churches', persisted.churches), ...arrayField('recentHistory', persisted.recentHistory), hourProgress: validHourProgress(persisted.hourProgress),
    ...(persisted.readingPosition !== undefined ? { readingPosition: persisted.readingPosition } : {}) };
}

export interface SavedRepository {
  readonly subscribe: Subscribe;
  getSaved(): Promise<SavedData>;
  replace(next: SavedData): Promise<SavedData>;
  update(transform: (previous: SavedData) => SavedData): Promise<SavedData>;
}

export class SampleSavedRepository implements SavedRepository {
  private readonly changes = createChanges();
  readonly subscribe = this.changes.subscribe;
  private state?: SavedData;
  private pending: Promise<unknown> = Promise.resolve();

  forgetCachedData() { this.state = undefined; this.changes.notify(); }
  settled(): Promise<unknown> { return this.pending; }
  constructor(private readonly storage: Storage = createMemoryStorage()) {}

  async getSaved(): Promise<SavedData> {
    if (this.state) return this.state;
    const raw = await this.storage.getItem('bookmarks');
    if (raw === null) return initial;
    const persisted = JSON.parse(raw) as Partial<SavedData>;
    if (!persisted || typeof persisted !== 'object' || Array.isArray(persisted)) throw new Error('invalid-saved-store');
    return hydrate(persisted);
  }

  replace(next: SavedData): Promise<SavedData> {
    return this.update(() => next);
  }

  update(transform: (previous: SavedData) => SavedData): Promise<SavedData> {
    const result = this.pending.then(async () => {
      const next = transform(await this.getSaved());
      await this.storage.setItem('bookmarks', JSON.stringify(next));
      this.state = next;
      this.changes.notify();
      return next;
    });
    this.pending = result.catch(() => undefined);
    return result;
  }
}
