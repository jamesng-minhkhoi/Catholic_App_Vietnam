import previewJson from '../sample/churches-preview.json';
import churchesJson from '../sample/churches.json';
import type { Church, ChurchCoverage, ChurchPlace, ChurchesData } from '../contracts/churches';
import type { MassTimetable } from '../../logic/next-mass';
import { timetableFromSchedules } from '../../logic/next-mass';



export interface ChurchesRepository {
  list(): Promise<readonly Church[]>;
  getById(churchId: string): Promise<Church | null>;
  getTimetable(churchId: string): Promise<MassTimetable | null>;
  getCoverage(): Promise<ChurchCoverage | null>;
  listPlaces(): Promise<readonly ChurchPlace[]>;
}

export class SampleChurchesRepository implements ChurchesRepository {
  private readonly data: ChurchesData;
  private readonly churches: readonly Church[];

  constructor(preview = false) {
    this.data = (preview ? previewJson : churchesJson) as ChurchesData;
    this.churches = this.data.items.map(church => church.scheduleStatus === 'verified'
      ? church : { ...church, nextMassTime: null, nextMassIsUrgent: false, schedules: [] });
  }
  list(): Promise<readonly Church[]> {
    return Promise.resolve(this.churches);
  }

  getById(churchId: string): Promise<Church | null> {
    return Promise.resolve(this.churches.find((church) => church.id === churchId) ?? null);
  }

  getTimetable(churchId: string): Promise<MassTimetable | null> {
    const church = this.churches.find((item) => item.id === churchId);
    if (church?.scheduleStatus !== 'verified') return Promise.resolve(null);
    return Promise.resolve(timetableFromSchedules(church.schedules));
  }

  getCoverage(): Promise<ChurchCoverage | null> {
    return Promise.resolve(this.data.coverage);
  }

  listPlaces(): Promise<readonly ChurchPlace[]> {
    return Promise.resolve(this.data.places);
  }
}
