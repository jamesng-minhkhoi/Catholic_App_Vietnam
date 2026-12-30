import hoursJson from '../sample/hours.json';
import type { HourOffice, HourOfficeKey, HoursData } from '../contracts/hours';

const data = hoursJson as unknown as HoursData;

export interface HoursRepository {
  listByDate(date: string): Promise<readonly HourOffice[] | null>;
  getByOffice(date: string, office: HourOfficeKey): Promise<HourOffice | null>;
  getById(officeId: string): Promise<HourOffice | null>;
}

export class SampleHoursRepository implements HoursRepository {
  listByDate(date: string): Promise<readonly HourOffice[] | null> {
    if (date !== data.date) return Promise.resolve(null);
    return Promise.resolve(data.items);
  }

  getByOffice(date: string, office: HourOfficeKey): Promise<HourOffice | null> {
    if (date !== data.date) return Promise.resolve(null);
    return Promise.resolve(data.items.find((item) => item.office === office) ?? null);
  }

  getById(officeId: string): Promise<HourOffice | null> {
    return Promise.resolve(data.items.find((item) => item.id === officeId) ?? null);
  }
}
