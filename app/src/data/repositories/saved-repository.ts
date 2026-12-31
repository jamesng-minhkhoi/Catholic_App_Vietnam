import savedJson from '../sample/saved.json';
import { createChanges } from './changes';
import type { Subscribe } from './changes';
import type { SavedData } from '../contracts/saved';

const initial = savedJson as unknown as SavedData;

export interface SavedRepository {
  readonly subscribe: Subscribe;
  getSaved(): Promise<SavedData>;
  replace(next: SavedData): Promise<SavedData>;
}

export class SampleSavedRepository implements SavedRepository {
  private readonly changes = createChanges();
  readonly subscribe = this.changes.subscribe;
  private state: SavedData = initial;

  getSaved(): Promise<SavedData> {
    return Promise.resolve(this.state);
  }

  replace(next: SavedData): Promise<SavedData> {
    this.state = next;
    this.changes.notify();
    return Promise.resolve(next);
  }
}
