import { afterEach, expect, jest, test } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { onForeground } from '../../../services/foreground';
import { DataProvider } from '../../provider';
import { createSampleRepositories } from '../../repositories/create-sample-repositories';
import { useNextMass } from '../use-next-mass';
import { useNotes, useNoteSearch } from '../use-notes';
import { useSaved } from '../use-saved';
import { useToday } from '../use-today';

jest.mock('../../../services/foreground', () => ({ onForeground: jest.fn(() => jest.fn()) }));

afterEach(() => {
  jest.useRealTimers();
  jest.clearAllMocks();
});

test('Mass advances on the minute and on resume without loading again', async () => {
  jest.useFakeTimers({ now: Date.parse('2026-12-30T10:30:59.999Z') });
  const statuses: string[] = [];
  const { result } = await renderHook(() => {
    const mass = useNextMass('church-mau-a');
    statuses.push(mass.status);
    return mass.data;
  }, { wrapper: DataProvider });
  expect(result.current?.time).toBe('17:30');
  statuses.length = 0;
  await act(async () => { jest.advanceTimersByTime(1); });
  expect(result.current?.time).toBe('19:00');
  jest.setSystemTime(new Date('2026-12-30T12:01:00Z'));
  await act(async () => { jest.mocked(onForeground).mock.calls[0][0](); });
  expect(result.current?.date).toBe('2026-12-31');
  expect(statuses).not.toContain('loading');
});

test('today reschedules midnight after returning to the foreground', async () => {
  jest.useFakeTimers({ now: Date.parse('2026-12-29T11:00:00Z') });
  const { result } = await renderHook(useToday);
  jest.setSystemTime(new Date('2026-12-31T16:59:59.999Z'));
  await act(async () => { jest.mocked(onForeground).mock.calls[0][0](); });
  expect(result.current.day).toBe(31);
  await act(async () => { jest.advanceTimersByTime(1); });
  expect(result.current.day).toBe(1);
});

test('mounted notes, search and saved reflect writes without reloading screens', async () => {
  const repositories = createSampleRepositories();
  const { notes, saved } = repositories;
  const statuses: string[] = [];
  function Wrapper({ children }: { children: ReactNode }) {
    return <DataProvider repositories={repositories}>{children}</DataProvider>;
  }
  const { result } = await renderHook(() => {
    const list = useNotes();
    const search = useNoteSearch('refreshmarker');
    const items = useSaved();
    statuses.push(list.status, search.status, items.status);
    return { list: list.data, search: search.data, items: items.data };
  }, { wrapper: Wrapper });
  const note = { ...(await notes.list())[0], id: 'new', body: 'refreshmarker' };
  const initial = await saved.getSaved();
  expect(result.current.items).toEqual(initial);
  statuses.length = 0;
  await act(async () => { await notes.save(note); });
  expect(result.current.list).toContainEqual(note);
  expect(result.current.search).toEqual([note]);
  await act(async () => {
    await notes.remove(note.id);
    await saved.replace({ ...initial, churches: [] });
  });
  expect(result.current.list).not.toContainEqual(note);
  expect(result.current.search).toEqual([]);
  expect(result.current.items?.churches).toEqual([]);
  expect(statuses).not.toContain('loading');
});
