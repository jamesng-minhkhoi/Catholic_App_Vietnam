import { useCallback, useMemo, useState } from 'react';
import { EMPTY_CHURCH_FILTER, filterAndSortChurches, type FilterKey, type QuickChipKey } from '../../logic/church-filter';
import { activeFilterKeys, clearFilterKey, findDroppableFilter, unknownChurchesInScope } from '../../logic/church-filter-options';
import { pinHomeChurch, verifiedMapChurches } from '../../logic/church-search';
import { requestChurchLocation } from '../../services/location';
import type { Church } from '../contracts/churches';
import { quickChipFilter, toDirectoryRowModel, type DirectoryRowModel } from './church-directory-helpers';
import { useChurchFilterState, type ChurchFilterState } from './church-filter-store';
import { useChurches } from './use-churches';
import { useDioceses } from './use-dioceses';
import { useNow } from './use-now';
import { useSaved } from './use-saved';

export type { DirectoryRowModel, ChurchThirdLine } from './church-directory-helpers';

function computeOrdered(allChurches: readonly Church[], state: ChurchFilterState, now: Date, homeChurchId: string | null) {
  const matched = state.onlyUnknown
    ? unknownChurchesInScope(allChurches, state.filter.place, state.userCoords)
    : filterAndSortChurches(allChurches, state.filter, now, state.userCoords, {
      nearbyEvening: state.quickChip === 'evening' && state.filter.place.kind === 'all',
    });
  return pinHomeChurch(matched, homeChurchId);
}

function useQuickChipToggle(state: ChurchFilterState, update: ReturnType<typeof useChurchFilterState>['update'], setLocating: (v: boolean) => void) {
  return useCallback(async (chip: QuickChipKey) => {
    if (!chip || state.quickChip === chip) {
      update(prev => ({ quickChip: '', filter: EMPTY_CHURCH_FILTER, appliedFromSheet: false, onlyUnknown: false, locationDenied: false, stayOnList: prev.stayOnList }));
      return;
    }
    if (chip === 'nearby') {
      setLocating(true);
      const result = await requestChurchLocation();
      setLocating(false);
      if (result.status !== 'ok') {
        update({ quickChip: '', filter: EMPTY_CHURCH_FILTER, appliedFromSheet: false, onlyUnknown: false, stayOnList: true, userCoords: null, locationDenied: true });
        return;
      }
      update({ quickChip: 'nearby', filter: quickChipFilter('nearby'), appliedFromSheet: false, onlyUnknown: false, stayOnList: true, userCoords: result.coords, locationDenied: false });
      return;
    }
    update({ quickChip: chip, filter: quickChipFilter(chip), appliedFromSheet: false, onlyUnknown: false, stayOnList: true, locationDenied: false });
  }, [setLocating, state.quickChip, update]);
}

export function useChurchDirectoryView(nowOverride?: Date) {
  const { state, update, reset } = useChurchFilterState();
  const churchesResult = useChurches();
  const diocesesResult = useDioceses();
  const savedResult = useSaved();
  const [locating, setLocating] = useState(false);
  const now = useNow(nowOverride);
  const allChurches = useMemo(() => churchesResult.data ?? [], [churchesResult.data]);
  const dioceses = useMemo(() => diocesesResult.data ?? [], [diocesesResult.data]);
  const homeChurchId = savedResult.data?.homeChurchId ?? null;
  const toggleQuickChip = useQuickChipToggle(state, update, setLocating);
  const removeChip = useCallback((key: FilterKey) => {
    const next = clearFilterKey(state.filter, key);
    const keep = activeFilterKeys(next).length > 0;
    update({ filter: next, appliedFromSheet: keep ? state.appliedFromSheet : false, quickChip: keep ? state.quickChip : '', onlyUnknown: false, stayOnList: true, locationDenied: key === 'place' ? false : state.locationDenied });
  }, [state.appliedFromSheet, state.filter, state.locationDenied, state.quickChip, update]);
  const showUnknown = useCallback(() => update({ onlyUnknown: true, stayOnList: true }), [update]);
  const allowMap = useCallback(() => update({ filter: EMPTY_CHURCH_FILTER, quickChip: '', appliedFromSheet: false, onlyUnknown: false, stayOnList: false, locationDenied: false }), [update]);
  const ordered = useMemo(() => computeOrdered(allChurches, state, now, homeChurchId), [allChurches, homeChurchId, now, state]);
  const rows: DirectoryRowModel[] = useMemo(
    () => ordered.map((c, i) => toDirectoryRowModel(c, i, homeChurchId, state.filter, state.quickChip, now, state.userCoords)),
    [homeChurchId, now, ordered, state.filter, state.quickChip, state.userCoords],
  );
  const unknownCount = useMemo(() => unknownChurchesInScope(allChurches, state.filter.place, state.userCoords).length, [allChurches, state.filter.place, state.userCoords]);
  const droppable = useMemo(() => ordered.length === 0 ? findDroppableFilter(allChurches, state.filter, now) : null, [allChurches, now, ordered.length, state.filter]);
  const homeChurch = useMemo(() => allChurches.find(c => c.id === homeChurchId) ?? null, [allChurches, homeChurchId]);
  return {
    status: churchesResult.status, state, allChurches, dioceses, rows, homeChurch, locating, toggleQuickChip, removeChip, clearAll: reset, showUnknown, allowMap,
    activeCount: activeFilterKeys(state.filter).length, hasMapChurches: verifiedMapChurches(ordered).length > 0, unknownCount,
    showEveningUnknown: state.quickChip === 'evening' && !state.onlyUnknown && unknownCount > 0, droppable,
  };
}
