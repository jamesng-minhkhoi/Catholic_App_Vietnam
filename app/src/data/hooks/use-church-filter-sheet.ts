import { useCallback, useMemo, useState } from 'react';
import { EMPTY_CHURCH_FILTER, filterAndSortChurches, type ChurchFilter } from '../../logic/church-filter';
import { activeFilterKeys, availableDioceseIds, availableKinds, availableLanguages, availableProvinces, availableWards, type WardOption } from '../../logic/church-filter-options';
import { matchesSearch } from '../../logic/search';
import { requestChurchLocation } from '../../services/location';
import type { Church, ChurchPlace } from '../contracts/churches';
import type { Diocese } from '../contracts/dioceses';
import { useChurchFilterState } from './church-filter-store';
import { useChurches, usePlaces } from './use-churches';
import { useDioceses } from './use-dioceses';
import { useNow } from './use-now';

export type FilterSheetPage = 'root' | 'place' | 'diocese' | 'day' | 'time' | 'language' | 'kind';

function aliasesFor(name: string, parent: string | null, places: readonly ChurchPlace[]): string[] {
  return places
    .filter(p => p.nameVi === name && (parent === null ? p.parentVi === null : p.parentVi === parent))
    .flatMap(p => [...p.legacyAliases]);
}

export function computePlaceSearchLists(
  allChurches: readonly Church[],
  allDioceses: readonly Diocese[],
  allPlaces: readonly ChurchPlace[],
  placeQuery: string,
): { readonly provinces: string[]; readonly wards: WardOption[]; readonly dioceses: Diocese[] } {
  const provincesRaw = availableProvinces(allChurches);
  const wardsRaw = availableWards(allChurches);
  const ids = new Set(availableDioceseIds(allChurches));
  const diocesesRaw = allDioceses.filter(item => ids.has(item.id));
  if (!placeQuery.trim()) return { provinces: provincesRaw, wards: [], dioceses: diocesesRaw };
  return {
    provinces: provincesRaw.filter(name => matchesSearch([name, ...aliasesFor(name, null, allPlaces)].join(' '), placeQuery)),
    wards: wardsRaw.filter(w => matchesSearch([w.ward, w.displayWard, w.province, ...aliasesFor(w.ward, w.province, allPlaces)].join(' '), placeQuery)),
    dioceses: diocesesRaw.filter(d => matchesSearch([d.nameVi, d.subtitleVi, ...d.searchAliases].join(' '), placeQuery)),
  };
}

export function useChurchFilterSheet(initialPage?: FilterSheetPage, nowOverride?: Date) {
  const { state, update } = useChurchFilterState();
  const churchesResult = useChurches();
  const diocesesResult = useDioceses();
  const placesResult = usePlaces();
  const [draft, setDraft] = useState<ChurchFilter>(state.filter);
  const [page, setPage] = useState<FilterSheetPage>(initialPage ?? 'root');
  const [placeQuery, setPlaceQuery] = useState('');
  const [applying, setApplying] = useState(false);
  const now = useNow(nowOverride);
  const allChurches = useMemo(() => churchesResult.data ?? [], [churchesResult.data]);
  const allDioceses = useMemo(() => diocesesResult.data ?? [], [diocesesResult.data]);
  const allPlaces = useMemo(() => placesResult.data ?? [], [placesResult.data]);
  const draftCount = useMemo(() => filterAndSortChurches(allChurches, draft, now, state.userCoords).length, [allChurches, draft, now, state.userCoords]);
  const { provinces, wards, dioceses } = useMemo(() => computePlaceSearchLists(allChurches, allDioceses, allPlaces, placeQuery), [allChurches, allDioceses, allPlaces, placeQuery]);
  const languages = useMemo(() => availableLanguages(allChurches), [allChurches]);
  const kinds = useMemo(() => availableKinds(allChurches), [allChurches]);
  const resetDraft = useCallback(() => setDraft(EMPTY_CHURCH_FILTER), []);
  const applyDraft = useCallback(async () => {
    if (draft.place.kind === 'nearby' && !state.userCoords) {
      setApplying(true);
      const result = await requestChurchLocation();
      setApplying(false);
      if (result.status !== 'ok') {
        update({ filter: EMPTY_CHURCH_FILTER, quickChip: '', appliedFromSheet: false, onlyUnknown: false, stayOnList: true, userCoords: null, locationDenied: true });
        return;
      }
      update({ filter: draft, quickChip: '', appliedFromSheet: activeFilterKeys(draft).length > 0, onlyUnknown: false, stayOnList: true, userCoords: result.coords, locationDenied: false });
      return;
    }
    update({ filter: draft, quickChip: '', appliedFromSheet: activeFilterKeys(draft).length > 0, onlyUnknown: false, stayOnList: true, locationDenied: false });
  }, [draft, state.userCoords, update]);
  return { draft, setDraft, page, setPage, placeQuery, setPlaceQuery, applying, draftCount, provinces, wards, dioceses, allDioceses, languages, kinds, resetDraft, applyDraft };
}
