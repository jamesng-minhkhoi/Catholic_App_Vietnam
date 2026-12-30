import feastsJson from '../sample/feasts.json';
import type { Feast, FeastsData } from '../contracts/feasts';

const data = feastsJson as unknown as FeastsData;

export interface FeastsRepository {
  listByYear(year: number): Promise<readonly Feast[] | null>;
  getByDate(date: string): Promise<Feast | null>;
}

export class SampleFeastsRepository implements FeastsRepository {
  listByYear(year: number): Promise<readonly Feast[] | null> {
    const prefix = `${String(year).padStart(4, '0')}-`;
    const items = data.items.filter((feast) => feast.date.startsWith(prefix)).slice().sort((left, right) => left.date.localeCompare(right.date));
    return Promise.resolve(items.length > 0 ? items : null);
  }

  getByDate(date: string): Promise<Feast | null> {
    return Promise.resolve(data.items.find((feast) => feast.date === date) ?? null);
  }
}
