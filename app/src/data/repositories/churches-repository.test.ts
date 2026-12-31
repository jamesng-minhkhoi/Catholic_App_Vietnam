import { expect, test } from '@jest/globals';
import { SampleChurchesRepository } from './churches-repository';

test('only churches with verified times give a timetable', async () => {
  const churches = new SampleChurchesRepository();
  const items = await churches.list();
  const statuses = new Set(items.map((church) => church.scheduleStatus));
  expect(statuses).toEqual(new Set(['verified', 'missing', 'stale']));
  for (const church of items) {
    if (church.scheduleStatus !== 'verified') {
      expect(church).toMatchObject({ nextMassTime: null, nextMassIsUrgent: false });
      expect(await churches.getById(church.id)).toEqual(church);
    }
    const timetable = await churches.getTimetable(church.id);
    expect(timetable !== null).toBe(church.scheduleStatus === 'verified');
  }
});
