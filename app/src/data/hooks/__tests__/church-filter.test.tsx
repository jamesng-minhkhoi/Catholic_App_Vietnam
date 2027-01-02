import { describe, expect, jest, test } from '@jest/globals';
import { INITIAL_CHURCH_FILTER_STATE } from '../church-filter-store';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { DataProvider } from '../../provider';
import { mapAllowed, mapButtonAllowed, toDirectoryRowModel } from '../church-directory-helpers';
import { useChurchDirectoryView } from '../use-church-directory-view';
import { computePlaceSearchLists, useChurchFilterSheet } from '../use-church-filter-sheet';
import { useNow } from '../use-now';
import { requestChurchLocation } from '../../../services/location';
import { everyMinute } from '../clock';
import { SampleChurchesRepository } from '../../repositories/churches-repository';
import { SampleDiocesesRepository } from '../../repositories/dioceses-repository';

jest.mock('../../../services/location', () => ({ requestChurchLocation: jest.fn() }));
jest.mock('../clock', () => ({ everyMinute: jest.fn(() => jest.fn()) }));

const mockedLocation = jest.mocked(requestChurchLocation);
const mockedEveryMinute = jest.mocked(everyMinute);
function wrapper({ children }: { readonly children: ReactNode }) {
  return <DataProvider churchPreview>{children}</DataProvider>;
}

describe('church filter state & helpers', () => {
  test('useNow refreshes when everyMinute invokes its callback', async () => {
    let tick: (() => void) | undefined;
    mockedEveryMinute.mockImplementation(cb => { tick = cb; return jest.fn(); });
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2027-01-03T09:00:00Z'));
    const hook = await renderHook(() => useNow());
    expect(hook.result.current.toISOString()).toBe('2027-01-03T09:00:00.000Z');
    jest.setSystemTime(new Date('2027-01-03T09:01:00Z'));
    await act(() => { tick?.(); });
    expect(hook.result.current.toISOString()).toBe('2027-01-03T09:01:00.000Z');
    jest.useRealTimers();
  });

  test('mapAllowed respects stayOnList while mapButtonAllowed keeps the map button reachable', () => {
    const base = { available: true, guideStep: 0, hasActiveFilter: false, locationDenied: false, onlyUnknown: false, stayOnList: false, hasMapChurches: true };
    expect(mapAllowed(base)).toBe(true);
    expect(mapButtonAllowed(base)).toBe(true);
    expect(mapAllowed({ ...base, stayOnList: true })).toBe(false);
    expect(mapButtonAllowed({ ...base, stayOnList: true })).toBe(true);
    expect(mapAllowed({ ...base, hasActiveFilter: true })).toBe(false);
    expect(mapButtonAllowed({ ...base, hasActiveFilter: true })).toBe(false);
    expect(mapAllowed({ ...base, locationDenied: true })).toBe(false);
    expect(mapAllowed({ ...base, onlyUnknown: true })).toBe(false);
    expect(mapAllowed({ ...base, guideStep: 7 })).toBe(false);
  });

  test('computePlaceSearchLists matches provinces via legacyAliases, wards, and dioceses', async () => {
    const repo = new SampleChurchesRepository(true);
    const churches = await repo.list();
    const places = await repo.listPlaces();
    const dioceses = await new SampleDiocesesRepository().list();
    const saigon = computePlaceSearchLists(churches, dioceses, places, 'Sai Gon');
    expect(saigon.provinces).toEqual(['Thành phố Hồ Chí Minh']);
    expect(saigon.dioceses.map(d => d.id)).toEqual(['diocese-hcm']);
    expect(computePlaceSearchLists(churches, dioceses, places, 'xuan hoa').wards.map(w => w.ward)).toEqual(['Xuân Hòa']);
    expect(computePlaceSearchLists(churches, dioceses, places, 'khong ton tai')).toEqual({ provinces: [], wards: [], dioceses: [] });
  });

  test('toDirectoryRowModel joins card distance number and unit with non-breaking space (W7)', async () => {
    const repo = new SampleChurchesRepository(true);
    const churches = await repo.list();
    const choDui = churches.find(c => c.id === 'church-hcm-cho-dui');
    if (!choDui) throw new Error('missing-cho-dui');
    const row = toDirectoryRowModel(
      choDui,
      0,
      null,
      { place: { kind: 'all' }, day: 'all', timeOfDay: 'all', language: '', kind: '' },
      '',
      new Date('2027-01-03T09:30:00Z'),
      { lat: 10.783, lng: 106.695 },
    );
    expect(row.distanceLabel).toMatch(/^\d+,\d\u00A0km$/);
    expect(row.displayMeta).toContain('\u00A0km');
  });

  test('the finder opens on the list, with the map one tap away', () => {
    expect(INITIAL_CHURCH_FILTER_STATE.stayOnList).toBe(true);
    const input = { available: true, guideStep: 0, hasActiveFilter: false, locationDenied: false, onlyUnknown: false, stayOnList: INITIAL_CHURCH_FILTER_STATE.stayOnList, hasMapChurches: true };
    expect(mapAllowed(input)).toBe(false);
    expect(mapButtonAllowed(input)).toBe(true);
  });

  test('quick chip toggles on/off, stays on list after clearing, and allowMap re-enables map', async () => {
    mockedLocation.mockResolvedValueOnce({ status: 'denied' });
    const hook = await renderHook(() => useChurchDirectoryView(new Date('2027-01-03T09:30:00Z')), { wrapper });
    await act(async () => { await hook.result.current.toggleQuickChip('nearby'); });
    expect(hook.result.current.state.locationDenied).toBe(true);
    expect(hook.result.current.state.stayOnList).toBe(true);
    await act(async () => { await hook.result.current.toggleQuickChip('evening'); });
    expect(hook.result.current.showEveningUnknown).toBe(true);
    expect(hook.result.current.unknownCount).toBe(5);
    await act(async () => { hook.result.current.showUnknown(); });
    expect(hook.result.current.rows).toHaveLength(5);
    await act(async () => { hook.result.current.clearAll(); });
    expect(hook.result.current.state.stayOnList).toBe(true);
    await act(async () => { hook.result.current.allowMap(); });
    expect(hook.result.current.state.stayOnList).toBe(false);
  });

  test('filter sheet edits draft until applied and finds droppable filter on verified data', async () => {
    const sampleWrapper = ({ children }: { readonly children: ReactNode }) => <DataProvider churchPreview={false}>{children}</DataProvider>;
    const hook = await renderHook(() => ({
      view: useChurchDirectoryView(new Date('2027-01-03T09:30:00Z')),
      sheet: useChurchFilterSheet('root', new Date('2027-01-03T09:30:00Z')),
    }), { wrapper: sampleWrapper });
    await act(async () => { hook.result.current.sheet.setDraft(prev => ({ ...prev, day: 'sunday', language: 'Tiếng Pháp' })); });
    expect(hook.result.current.sheet.draftCount).toBe(0);
    expect(hook.result.current.view.state.appliedFromSheet).toBe(false);
    await act(async () => { await hook.result.current.sheet.applyDraft(); });
    expect(hook.result.current.view.state.appliedFromSheet).toBe(true);
    expect(hook.result.current.view.state.stayOnList).toBe(true);
    expect(hook.result.current.view.droppable).toBe('language');
    await act(async () => { hook.result.current.view.removeChip('language'); });
    await act(async () => { hook.result.current.view.removeChip('day'); });
    expect(hook.result.current.view.state.appliedFromSheet).toBe(false);
    expect(hook.result.current.view.state.stayOnList).toBe(true);
  });
});
