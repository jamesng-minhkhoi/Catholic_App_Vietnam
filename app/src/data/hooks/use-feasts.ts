import { matchesSearch } from '../../logic/search';
import { picture } from './pictures';
import { useToday } from './use-today';
import { weekdayIndex } from '../../logic/date';
import { useCallback, useState } from 'react';
import type { Feast } from '../contracts/feasts';
import { useRepositories, useSelection } from '../provider';
import { useLoadable } from './use-loadable';
import type { Loadable } from './use-loadable';

export function useFeasts(year: number): Loadable<readonly Feast[]> {
  const { feasts } = useRepositories();
  const load = useCallback(() => feasts.listByYear(year), [feasts, year]);
  return useLoadable(load);
}

export function useFeastByDate(date: string): Loadable<Feast> {
  const { feasts } = useRepositories();
  const load = useCallback(() => feasts.getByDate(date), [feasts, date]);
  return useLoadable(load);
}

export function useFeastSearch(draftYear?: string) {
  const [selection] = useSelection();
  const today = useToday();
  const year = draftYear && /^\d{4}$/.test(draftYear) ? Number(draftYear) : selection?.year ?? today.year;
  const { data, status } = useFeasts(year);
  const [query, search] = useState('');
  const [all, showAll] = useState(false);
  const items = data ?? [];
  const filtered = items.filter(item => (all || item.isGreatFeast) && (!query.trim() ||
    [item.nameVi, item.nameEn, ...item.searchAliases].some(name => matchesSearch(name, query))));
  const rows = filtered.map((item, index) => ({
    ...item, weekday: weekdayIndex({ year, month: item.month, day: item.dayOfMonth }),
    key: item.date, thumb: picture(item.thumbAsset) ?? picture(item.wideAsset),
    first: item.month !== filtered[index - 1]?.month, last: item.month !== filtered[index + 1]?.month,
  }));
  return { rows, year, query, search, all, showAll, loading: status === 'loading', missing: !items.length };
}
