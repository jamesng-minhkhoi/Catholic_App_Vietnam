import prayersJson from '../sample/prayers.json';
import type { Prayer, PrayersData } from '../contracts/prayers';

const data = prayersJson as unknown as PrayersData;

export interface PrayersRepository {
  list(): Promise<readonly Prayer[]>;
  getById(prayerId: string): Promise<Prayer | null>;
}

export class SamplePrayersRepository implements PrayersRepository {
  list(): Promise<readonly Prayer[]> {
    return Promise.resolve(data.items);
  }

  getById(prayerId: string): Promise<Prayer | null> {
    return Promise.resolve(data.items.find((prayer) => prayer.id === prayerId) ?? null);
  }
}
