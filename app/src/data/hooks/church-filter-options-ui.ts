import type { ChurchFilter } from '../../logic/church-filter';
import type { Diocese } from '../contracts/dioceses';
import { dayLabel, provinceRowLabel, timeLabel, type FilterWordSet } from './use-church-filter-labels';

export type FilterOptionItem = {
  readonly key: string;
  readonly label: string;
  readonly chosen: boolean;
  readonly detail?: string;
  readonly onPress: () => void;
};

type OptionSource = {
  readonly draft: ChurchFilter;
  readonly dioceses: readonly Diocese[];
  readonly languages: readonly string[];
  readonly kinds: readonly string[];
  readonly words: FilterWordSet;
  readonly setDraft: (next: (prev: ChurchFilter) => ChurchFilter) => void;
};

export function buildFilterPageOptions(page: string, source: OptionSource): FilterOptionItem[] {
  const { draft, dioceses, languages, kinds, words, setDraft } = source;
  if (page === 'diocese') {
    return [
      { key: 'all', label: words.filterAll, chosen: draft.place.kind === 'all', onPress: () => setDraft(p => ({ ...p, place: { kind: 'all' } })) },
      ...dioceses.map(d => ({
        key: d.id, label: provinceRowLabel(d.nameVi, words), detail: d.subtitleVi,
        chosen: draft.place.kind === 'diocese' && draft.place.dioceseId === d.id,
        onPress: () => setDraft(p => ({ ...p, place: { kind: 'diocese', dioceseId: d.id } })),
      })),
    ];
  }
  if (page === 'day') {
    return (['all', 'today', 'weekday', 'saturday', 'sunday'] as const).map(value => ({
      key: value, label: dayLabel(value, words), chosen: draft.day === value,
      onPress: () => setDraft(p => ({ ...p, day: value })),
    }));
  }
  if (page === 'time') {
    return (['all', 'morning', 'afternoon', 'evening'] as const).map(value => ({
      key: value, label: timeLabel(value, words), chosen: draft.timeOfDay === value,
      onPress: () => setDraft(p => ({ ...p, timeOfDay: value })),
    }));
  }
  if (page === 'language') {
    return [
      { key: 'all', label: words.filterAll, chosen: !draft.language, onPress: () => setDraft(p => ({ ...p, language: '' })) },
      ...languages.map(lang => ({ key: lang, label: lang, chosen: draft.language === lang, onPress: () => setDraft(p => ({ ...p, language: lang })) })),
    ];
  }
  if (page === 'kind') {
    return [
      { key: 'all', label: words.filterAll, chosen: !draft.kind, onPress: () => setDraft(p => ({ ...p, kind: '' })) },
      ...kinds.map(kind => ({ key: kind, label: kind, chosen: draft.kind === kind, onPress: () => setDraft(p => ({ ...p, kind })) })),
    ];
  }
  return [];
}

export function filterSheetTitle(
  page: string,
  words: Pick<FilterWordSet & { filterTitle: string; filterPlace: string; filterByDiocese: string; filterDay: string; filterTime: string; filterLanguage: string; filterKind: string }, 'filterTitle' | 'filterPlace' | 'filterByDiocese' | 'filterDay' | 'filterTime' | 'filterLanguage' | 'filterKind'>,
): string {
  if (page === 'place') return words.filterPlace;
  if (page === 'diocese') return words.filterByDiocese;
  if (page === 'day') return words.filterDay;
  if (page === 'time') return words.filterTime;
  if (page === 'language') return words.filterLanguage;
  if (page === 'kind') return words.filterKind;
  return words.filterTitle;
}

export function sheetChrome(page: string, initialPage: string, closeLabel: string, backLabel: string, clearAll: string) {
  const isRoot = page === 'root';
  return {
    isRoot,
    isPlace: page === 'place',
    isOptionList: !isRoot && page !== 'place',
    leadIcon: (isRoot ? 'close' : 'chevron-left') as 'close' | 'chevron-left',
    closeLabel: isRoot ? closeLabel : backLabel,
    backTarget: (page === 'diocese' && initialPage !== 'diocese' ? 'place' : 'root') as 'place' | 'root',
    rightActionLabel: isRoot ? clearAll : undefined,
  };
}
