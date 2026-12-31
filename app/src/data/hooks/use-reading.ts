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

export function useReadingPart(date: string, selected?: string) {
  const { data, status } = useReading(date);
  const items = data?.items ?? [];
  const part = items.find(item => item.id === selected) ?? items[0];
  const paragraphs = part?.textAvailable ? part.paragraphs : [];
  const verses = paragraphs.flatMap(group => group.verses.map((verse, index) => ({
    number: Number(verse.number) || -1,
    marker: Number(verse.number) ? undefined : verse.number,
    text: verse.text, marked: verse.highlighted, startsParagraph: index === 0,
  })));
  return {
    data, part, verses, status,
    chips: items.map(item => ({ key: item.id, label: item.labelVi })),
  };
}
