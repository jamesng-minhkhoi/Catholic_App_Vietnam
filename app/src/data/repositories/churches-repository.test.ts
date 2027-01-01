import { expect, test } from '@jest/globals';
import { SampleChurchesRepository } from './churches-repository';
import { SampleSourcesRepository } from './sources-repository';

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

test('factual beta directory contains five credited church previews and no inferred schedules or distances', async () => {
  const churches = new SampleChurchesRepository(true);
  const sources = new SampleSourcesRepository(true);
  const items = await churches.list();
  expect(items.map(church => church.id)).toEqual([
    'church-hcm-tan-dinh', 'church-hcm-cho-dui', 'church-hcm-cho-quan',
    'church-hcm-da-minh', 'church-hcm-duc-ba',
  ]);
  expect((await churches.getCoverage())?.coveredAreasVi).toEqual(['Thành phố Hồ Chí Minh']);
  for (const church of items) {
    expect(church).toMatchObject({ sample: false, phone: null, distanceKm: null, distanceLabelVi: null,
      scheduleStatus: 'missing', verifiedOn: null, nextMassTime: null, nextMassIsUrgent: false, schedules: [],
      patronAvatarAsset: null, previewAvatarAsset: church.photoAsset, coords: { sample: false } });
    expect(church.photoAsset).toBeTruthy();
    expect(await churches.getTimetable(church.id)).toBeNull();
    expect((await sources.getById(church.sourceId))?.url).toMatch(/^https:\/\/tgpsaigon\.net\//);
    const photo = await sources.getById(church.photoSourceId ?? '');
    expect(photo?.url).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
    expect(photo?.rightsStatusVi).toMatch(/^CC BY/);
    expect(photo?.rightsholderVi).toBeTruthy();
  }
  expect(await new SampleChurchesRepository().list()).toHaveLength(4);
});
