import diocesesJson from '../sample/dioceses.json';
import type { Diocese, DiocesesData } from '../contracts/dioceses';

const data = diocesesJson as unknown as DiocesesData;

export interface DiocesesRepository {
  list(): Promise<readonly Diocese[]>;
  getById(dioceseId: string): Promise<Diocese | null>;
}

export class SampleDiocesesRepository implements DiocesesRepository {
  list(): Promise<readonly Diocese[]> {
    return Promise.resolve(data.items);
  }

  getById(dioceseId: string): Promise<Diocese | null> {
    return Promise.resolve(data.items.find((diocese) => diocese.id === dioceseId) ?? null);
  }
}
