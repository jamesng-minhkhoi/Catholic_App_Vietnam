import savedJson from '../sample/saved.json';
import type { SavedData } from '../contracts/saved';

const initial = savedJson as unknown as SavedData;

export interface SavedRepository {
  getSaved(): Promise<SavedData>;
  replace(next: SavedData): Promise<SavedData>;
}

export class SampleSavedRepository implements SavedRepository {
  private state: SavedData = initial;

  getSaved(): Promise<SavedData> {
    return Promise.resolve(this.state);
  }

  replace(next: SavedData): Promise<SavedData> {
    this.state = next;
    return Promise.resolve(next);
  }
}
