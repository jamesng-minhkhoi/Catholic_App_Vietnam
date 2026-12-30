import { useCallback } from 'react';
import type { ReadingSet } from '../contracts/readings';
import { useRepositories } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useReading(date: string): Loadable<ReadingSet> {
  const { readings } = useRepositories();
  const load = useCallback(() => readings.getReadingSet(date), [readings, date]);
  return useLoadable(load);
}

export function useReadingSet(setId: string): Loadable<ReadingSet> {
  const { readings } = useRepositories();
  const load = useCallback(() => readings.getById(setId), [readings, setId]);
  return useLoadable(load);
}
