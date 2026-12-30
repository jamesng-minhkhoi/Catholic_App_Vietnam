import readingsJson from '../sample/readings.json';
import type { ReadingItem, ReadingSet, ReadingsData } from '../contracts/readings';

const data = readingsJson as unknown as ReadingsData;

export interface ReadingsRepository {
  getReadingSet(date: string): Promise<ReadingSet | null>;
  getById(setId: string): Promise<ReadingSet | null>;
  getItem(itemId: string): Promise<ReadingItem | null>;
}

export class SampleReadingsRepository implements ReadingsRepository {
  getReadingSet(date: string): Promise<ReadingSet | null> {
    return Promise.resolve(data.sets.find((set) => set.date === date) ?? null);
  }

  getById(setId: string): Promise<ReadingSet | null> {
    return Promise.resolve(data.sets.find((set) => set.id === setId) ?? null);
  }

  getItem(itemId: string): Promise<ReadingItem | null> {
    for (const set of data.sets) {
      const item = set.items.find((candidate) => candidate.id === itemId);
      if (item) return Promise.resolve(item);
    }
    return Promise.resolve(null);
  }
}
