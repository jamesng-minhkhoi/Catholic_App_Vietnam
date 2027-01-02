import { describe, expect, test } from '@jest/globals';
import {
  EMPTY_CHURCH_FILTER, EVENING_START_MINUTES, filterAndSortChurches, matchingTimesForChurch,
  type ChurchFilter, type FilterableChurch,
} from './church-filter';
import {
  activeFilterKeys, availableDioceseIds, availableKinds, availableLanguages, availableProvinces, availableWards,
  clearFilterKey, findDroppableFilter, placeFilterFromPlace, sortProvincesForPicker, unknownChurchesInScope,
} from './church-filter-options';
import { formatCardMeta, formatWard, hasRealCoords, shortProvinceForChip, shortProvinceForRow } from './church-format';

const HCM = 'Thành phố Hồ Chí Minh';
const fixtures: FilterableChurch[] = [
  {
    id: 'duc-ba', wardVi: 'Sài Gòn', addressVi: '1 Công xã Paris, phường Sài Gòn', provinceVi: HCM, dioceseId: 'diocese-hcm', kind: 'Chính tòa', scheduleStatus: 'verified',
    coords: { lat: 10.77977, lng: 106.69906, sample: false },
    schedules: [
      { id: 'db-weekday', groupVi: 'Thứ Hai đến Thứ Sáu', times: ['08:00', '15:59', '17:30'], language: 'Tiếng Việt' },
      { id: 'db-sat', groupVi: 'Thứ Bảy', times: ['16:00', '18:00'], language: 'Tiếng Việt' },
      { id: 'db-sun', groupVi: 'Chúa Nhật', times: ['09:30'], language: 'Tiếng Anh' },
      { id: 'db-sun-vi', groupVi: 'Chúa Nhật', times: ['16:00', '17:30', '19:00'], language: 'Tiếng Việt' },
    ],
  },
  {
    id: 'tan-dinh', wardVi: 'Xuân Hòa', addressVi: '289 Hai Bà Trưng, phường Xuân Hòa', provinceVi: HCM, dioceseId: 'diocese-hcm', kind: 'Giáo xứ', scheduleStatus: 'verified',
    coords: { lat: 10.78835, lng: 106.69066, sample: false },
    schedules: [{ id: 'td-sat', groupVi: 'Thứ Bảy', times: ['17:30'] }, { id: 'td-sun', groupVi: 'Chúa Nhật', times: ['16:00', '17:30', '19:00'], language: 'Tiếng Việt' }],
  },
  {
    id: 'missing-near', wardVi: 'Bến Thành', addressVi: '1 Tôn Thất Tùng, phường Bến Thành', provinceVi: HCM, dioceseId: 'diocese-hcm', scheduleStatus: 'missing',
    coords: { lat: 10.76861, lng: 106.68896, sample: false }, schedules: [{ id: 'ms-sun', groupVi: 'Chúa Nhật', times: ['17:30'], language: 'Tiếng Anh' }],
  },
  {
    id: 'missing-far', wardVi: 'Xuân Hòa', addressVi: '10 Đường Xa, phường Xuân Hòa', provinceVi: 'Hà Nội', dioceseId: 'diocese-ha-noi', scheduleStatus: 'missing',
    coords: { lat: 21.0285, lng: 105.8542, sample: false }, schedules: [],
  },
  {
    id: 'stale-sample', wardVi: 'Phường Mẫu', addressVi: 'Địa chỉ mẫu', provinceVi: 'Hà Nội', dioceseId: 'diocese-ha-noi', scheduleStatus: 'stale',
    coords: { lat: 10.7798, lng: 106.6990, sample: true }, schedules: [{ id: 'st-sun', groupVi: 'Chúa Nhật', times: ['18:00'], language: 'Tiếng Anh' }],
  },
];

// 2027-01-03 is Sunday. 09:30 UTC = 16:30 VN. 2027-01-02T17:30 UTC = 2027-01-03 00:30 VN.
const SUNDAY_1630_VN = new Date('2027-01-03T09:30:00Z');
const EARLY_SUNDAY_VN = new Date('2027-01-02T17:30:00Z');

describe('church-filter', () => {
  test('evening starts at 16:00 and day=today always filters upcoming Vietnam times', () => {
    expect(EVENING_START_MINUTES).toBe(16 * 60);
    expect(matchingTimesForChurch(fixtures[0], { ...EMPTY_CHURCH_FILTER, day: 'weekday', timeOfDay: 'afternoon' }, SUNDAY_1630_VN)).toEqual(['15:59']);
    expect(matchingTimesForChurch(fixtures[0], { ...EMPTY_CHURCH_FILTER, day: 'today', timeOfDay: 'evening' }, SUNDAY_1630_VN)).toEqual(['17:30', '19:00']);
    expect(matchingTimesForChurch(fixtures[0], { ...EMPTY_CHURCH_FILTER, day: 'today', timeOfDay: 'evening' }, EARLY_SUNDAY_VN)).toEqual(['16:00', '17:30', '19:00']);
  });

  test('Thứ Hai đến Thứ Sáu matches weekday only; Thứ Bảy matches saturday only', () => {
    expect(matchingTimesForChurch(fixtures[0], { ...EMPTY_CHURCH_FILTER, day: 'weekday', timeOfDay: 'evening' }, SUNDAY_1630_VN)).toEqual(['17:30']);
    expect(matchingTimesForChurch(fixtures[1], { ...EMPTY_CHURCH_FILTER, day: 'weekday' }, SUNDAY_1630_VN)).toEqual([]);
    expect(matchingTimesForChurch(fixtures[1], { ...EMPTY_CHURCH_FILTER, day: 'saturday' }, SUNDAY_1630_VN)).toEqual(['17:30']);
  });

  test('day, time and language match within the same entry and skip unverified', () => {
    expect(filterAndSortChurches(fixtures, { ...EMPTY_CHURCH_FILTER, day: 'sunday', timeOfDay: 'evening', language: 'Tiếng Anh' }, SUNDAY_1630_VN)).toEqual([]);
    expect(filterAndSortChurches(fixtures, { ...EMPTY_CHURCH_FILTER, day: 'sunday', timeOfDay: 'morning', language: 'Tiếng Anh' }, SUNDAY_1630_VN).map(c => c.id)).toEqual(['duc-ba']);
    for (const f of [{ ...EMPTY_CHURCH_FILTER, day: 'sunday' as const }, { ...EMPTY_CHURCH_FILTER, timeOfDay: 'evening' as const }, { ...EMPTY_CHURCH_FILTER, language: 'Tiếng Anh' }]) {
      const ids = filterAndSortChurches(fixtures, f, SUNDAY_1630_VN).map(c => c.id);
      expect(ids).not.toContain('missing-near');
      expect(ids).not.toContain('stale-sample');
    }
  });

  test('place filters, nearbyEvening 5 km scope with fallback, and unknown scope', () => {
    const evening: ChurchFilter = { ...EMPTY_CHURCH_FILTER, day: 'today', timeOfDay: 'evening' };
    const farCoords = { lat: 21.0285, lng: 105.8542 };
    const sampleLast = [...fixtures, { ...fixtures[0], id: 'sample-ev', coords: { lat: 10.77, lng: 106.69, sample: true } }];
    expect(filterAndSortChurches(sampleLast, evening, SUNDAY_1630_VN, { lat: 10.78835, lng: 106.69066 }, { nearbyEvening: true }).map(c => c.id)).toEqual(['tan-dinh', 'duc-ba']);
    expect(filterAndSortChurches(sampleLast, evening, SUNDAY_1630_VN, farCoords, { nearbyEvening: true }).map(c => c.id)).toEqual(['tan-dinh', 'duc-ba', 'sample-ev']);
    expect(filterAndSortChurches(sampleLast, evening, SUNDAY_1630_VN, { lat: 10.78835, lng: 106.69066 }).map(c => c.id)).toEqual(['duc-ba', 'tan-dinh', 'sample-ev']);
    expect(filterAndSortChurches(fixtures, { ...EMPTY_CHURCH_FILTER, place: { kind: 'ward', ward: 'Xuân Hòa', province: HCM } }, SUNDAY_1630_VN).map(c => c.id)).toEqual(['tan-dinh']);
    expect(placeFilterFromPlace({ nameVi: 'Xuân Hòa', parentVi: HCM })).toEqual({ kind: 'ward', ward: 'Xuân Hòa', province: HCM });
    expect(unknownChurchesInScope(fixtures, { kind: 'all' }, { lat: 10.77977, lng: 106.69906 }).map(c => c.id)).toEqual(['missing-near']);
    expect(unknownChurchesInScope(fixtures, { kind: 'province', province: 'Hà Nội' }, null).map(c => c.id)).toEqual(['missing-far', 'stale-sample']);
    expect(hasRealCoords(fixtures[4].coords)).toBe(false);
  });

  test('province sorting pins initial choice and sorts rest by short name; only HCM keeps TP.', () => {
    const raw = ['Thành phố Đà Nẵng', HCM, 'Hà Nội', 'Thành phố Cần Thơ'];
    expect(sortProvincesForPicker(raw, null)).toEqual(['Thành phố Cần Thơ', 'Thành phố Đà Nẵng', 'Hà Nội', HCM]);
    expect(sortProvincesForPicker(raw, HCM)).toEqual([HCM, 'Thành phố Cần Thơ', 'Thành phố Đà Nẵng', 'Hà Nội']);
    expect(shortProvinceForRow(HCM, 'TP. Hồ Chí Minh')).toBe('TP. Hồ Chí Minh');
    expect(shortProvinceForRow('Thành phố Cần Thơ', 'TP. Hồ Chí Minh')).toBe('Cần Thơ');
    expect(shortProvinceForRow('Thành phố Đà Nẵng', 'TP. Hồ Chí Minh')).toBe('Đà Nẵng');
    expect(shortProvinceForRow('Hà Nội', 'TP. Hồ Chí Minh')).toBe('Hà Nội');
    expect(shortProvinceForChip(HCM, 'TP. HCM', 'TP. Hồ Chí Minh')).toBe('TP. HCM');
  });

  test('options, droppable filter and ward formatting helpers', () => {
    const filter: ChurchFilter = { ...EMPTY_CHURCH_FILTER, place: { kind: 'province', province: HCM }, day: 'sunday', language: 'Tiếng Pháp' };
    expect(findDroppableFilter(fixtures, filter, SUNDAY_1630_VN)).toBe('language');
    expect(activeFilterKeys(clearFilterKey(filter, 'language'))).toEqual(['place', 'day']);
    expect(availableProvinces(fixtures)).toEqual(['Hà Nội', HCM]);
    expect(availableWards(fixtures)).toHaveLength(5);
    expect(availableDioceseIds(fixtures)).toEqual(['diocese-hcm', 'diocese-ha-noi']);
    expect(availableLanguages(fixtures)).toEqual(['Tiếng Anh', 'Tiếng Việt']);
    expect(availableKinds(fixtures)).toEqual(['Chính tòa', 'Giáo xứ']);
    expect(formatWard('Phường Mẫu', 'Địa chỉ mẫu')).toBe('Phường Mẫu');
    expect(formatWard('Xuân Hòa', '289 Hai Bà Trưng, phường Xuân Hòa, TP. HCM')).toBe('Phường Xuân Hòa');
    expect(formatWard('Bình Khánh', 'Ấp 1, xã Bình Khánh')).toBe('Xã Bình Khánh');
    expect(formatWard('Côn Đảo', 'Đường 1, đặc khu Côn Đảo')).toBe('Đặc khu Côn Đảo');
    expect(formatCardMeta('Phường Sài Gòn', '470 m')).toBe('Phường Sài Gòn, 470 m');
  });
});
