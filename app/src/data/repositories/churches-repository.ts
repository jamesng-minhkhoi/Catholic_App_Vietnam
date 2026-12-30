import churchesJson from '../sample/churches.json';
import type { Church, ChurchCoverage, ChurchPlace, ChurchesData } from '../contracts/churches';
import type { MassTimetable } from '../../logic/next-mass';
import { timetableFromSchedules } from '../../logic/next-mass';

const data = churchesJson as unknown as ChurchesData;

export interface ChurchesRepository {
  list(): Promise<readonly Church[]>;
  getById(churchId: string): Promise<Church | null>;
  getTimetable(churchId: string): Promise<MassTimetable | null>;
  getCoverage(): Promise<ChurchCoverage | null>;
  listPlaces(): Promise<readonly ChurchPlace[]>;
}

export class SampleChurchesRepository implements ChurchesRepository {
  list(): Promise<readonly Church[]> {
    return Promise.resolve(data.items);
  }

  getById(churchId: string): Promise<Church | null> {
    return Promise.resolve(data.items.find((church) => church.id === churchId) ?? null);
  }

  getTimetable(churchId: string): Promise<MassTimetable | null> {
    const church = data.items.find((item) => item.id === churchId);
    if (church?.scheduleStatus !== 'verified') return Promise.resolve(null);
    return Promise.resolve(timetableFromSchedules(church.schedules));
  }

  getCoverage(): Promise<ChurchCoverage | null> {
    return Promise.resolve(data.coverage);
  }

  listPlaces(): Promise<readonly ChurchPlace[]> {
    return Promise.resolve(data.places);
  }
}
