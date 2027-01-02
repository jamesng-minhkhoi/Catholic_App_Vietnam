import { describe, expect, it, test } from '@jest/globals';
import { churchMatchesQuery, pinHomeChurch, verifiedMapChurches, distanceBetween, churchPreviewName, churchPreviewStreet } from '../../logic/church-search';
import { directionsUrl } from '../../services/links';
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
    'church-hcm-tan-dinh', 'church-hcm-cho-dui', 'church-hcm-duc-ba',
    'church-hcm-cho-quan', 'church-hcm-da-minh',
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

describe('church directory', () => {
  it('matches accented, unaccented, prefixed and multiword queries without false numeric matches', async () => {
    const rows = await new SampleChurchesRepository(true).list();
    const names = (query: string) => rows.filter(item => churchMatchesQuery(item, query)).map(item => item.id);
    expect(names('nhà thờ đức bà')).toEqual(['church-hcm-duc-ba']);
    expect(names('giao xu tan dinh')).toEqual(['church-hcm-tan-dinh']);
    expect(names('huyen sy')).toEqual(['church-hcm-cho-dui']);
    expect(names('Tôn Thất 1')).toEqual(['church-hcm-cho-dui']);
    expect(names('1')).not.toContain('church-hcm-cho-quan');
    expect(names('')).toHaveLength(5);
  });
  it('uses the approved compact preview labels without discarding full facts', async () => {
    const rows = await new SampleChurchesRepository(true).list();
    const item = rows.find(church => church.id === 'church-hcm-cho-dui')!;
    expect(churchPreviewName(item.nameVi)).toBe('Chợ Đũi');
    expect(churchPreviewStreet(item.addressVi)).toBe('1 Tôn Thất Tùng');
    expect(item.nameVi).toContain('Huyện Sỹ');
    expect(item.addressVi).toContain('Thành phố Hồ Chí Minh');
  });
  it('never sends fake coordinates to a map or directions handoff', async () => {
    const rows = await new SampleChurchesRepository(true).list();
    expect(verifiedMapChurches(rows)).toHaveLength(5);
    expect(verifiedMapChurches(await new SampleChurchesRepository(false).list())).toHaveLength(0);
    expect(directionsUrl(rows[0].coords)).toContain('https://www.google.com/maps/dir/?api=1&destination=');
    expect(() => directionsUrl({ lat: 200, lng: 0 })).toThrow();
    expect(distanceBetween(rows[0].coords, rows[0].coords)).toBe(0);
  });
  it('pins only an existing filtered church without duplicating it', async () => {
    const rows = await new SampleChurchesRepository(true).list();
    expect(pinHomeChurch(rows, 'church-hcm-duc-ba')[0]?.id).toBe('church-hcm-duc-ba');
    expect(pinHomeChurch(rows, 'church-hcm-duc-ba')).toHaveLength(rows.length);
    expect(pinHomeChurch(rows, 'missing')).toEqual(rows);
  });
});
