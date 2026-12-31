import daysJson from '../sample/days.json';
import type { DayRecord, DaysData } from '../contracts/days';

const data = daysJson as unknown as DaysData;

export interface DaysRepository {
  sourceFor(date: string): string | undefined;
  getDay(date: string): Promise<DayRecord | null>;
  getMonth(month: string): Promise<readonly DayRecord[] | null>;
}

export class SampleDaysRepository implements DaysRepository {
  sourceFor(date: string) {
    return data.items.find(item => item.date === date)?.sourceId;
  }

  getDay(date: string): Promise<DayRecord | null> {
    const found = data.items.find((item) => item.date === date && item.hasData) ?? null;
    return Promise.resolve(found);
  }

  getMonth(month: string): Promise<readonly DayRecord[] | null> {
    if (!/^\d{4}-\d{2}$/.test(month)) return Promise.resolve(null);
    const items = data.items
      .filter((item) => item.hasData && item.date.startsWith(`${month}-`))
      .slice()
      .sort((left, right) => left.date.localeCompare(right.date));
    return Promise.resolve(items.length > 0 ? items : null);
  }
}
