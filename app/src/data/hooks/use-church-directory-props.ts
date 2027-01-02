import type { ChurchFilter, FilterKey, QuickChipKey } from '../../logic/church-filter';
import type { Diocese } from '../contracts/dioceses';
import type { DirectoryRowModel } from './church-directory-helpers';
import { filterValueName, type FilterWordSet } from './use-church-filter-labels';

export type EmptyPropsData = {
  readonly title: string;
  readonly detail: string;
  readonly actionLabel: string;
  readonly droppable: FilterKey | null;
};

type EmptyWords = FilterWordSet & {
  readonly noneFoundLanguage: (name: string) => string;
  readonly noneFoundLanguageDetail: string;
  readonly noneFoundFilter: (name: string) => string;
  readonly noneFoundFilterDetail: string;
  readonly noneFoundAllDetail: string;
  readonly clearAll: string;
};

export function emptyStateProps(
  droppable: FilterKey | null,
  filter: ChurchFilter,
  dioceses: readonly Diocese[],
  words: EmptyWords,
  notFound: string,
): EmptyPropsData {
  if (!droppable) {
    return { title: notFound, detail: words.noneFoundAllDetail, actionLabel: words.clearAll, droppable: null };
  }
  const name = filterValueName(droppable, filter, dioceses, words);
  const isLang = droppable === 'language';
  return {
    title: isLang ? words.noneFoundLanguage(name) : words.noneFoundFilter(name),
    detail: isLang ? words.noneFoundLanguageDetail : words.noneFoundFilterDetail,
    actionLabel: words.removeFilter(name),
    droppable,
  };
}

export function thirdLineDisplay(
  row: DirectoryRowModel,
  words: {
    readonly nextMassTime: (time: string) => string;
    readonly eveningToday: (times: string) => string;
  },
  unverified: string,
) {
  const { thirdLine, isFirstResult } = row;
  if (thirdLine.kind === 'next') return { status: words.nextMassTime(thirdLine.times[0]), statusRed: isFirstResult };
  if (thirdLine.kind === 'tonight') return { status: words.eveningToday(thirdLine.times.join(', ')), statusRed: isFirstResult };
  if (thirdLine.kind === 'times') {
    return { status: thirdLine.times.join(', '), statusHighlight: isFirstResult ? thirdLine.firstTime ?? undefined : undefined };
  }
  return { status: unverified };
}

export function toFilterKey(raw: string): FilterKey {
  if (raw === 'day' || raw === 'timeOfDay' || raw === 'language' || raw === 'kind') return raw;
  return 'place';
}

export function toQuickChipKey(raw: string): QuickChipKey {
  if (raw === 'nearby' || raw === 'evening' || raw === 'sunday') return raw;
  return '';
}

export function churchRowEntry(
  row: DirectoryRowModel,
  returnId: string | undefined,
  displayName: string,
  homeLabel: string | undefined,
  thirdLine: { readonly status: string; readonly statusRed?: boolean; readonly statusHighlight?: string },
) {
  const { church } = row;
  return {
    id: church.id,
    focusOnReturn: returnId === church.id,
    name: church.nameVi,
    address: church.addressVi,
    displayName,
    displayAddress: row.displayMeta,
    distanceLabel: row.distanceLabel ?? undefined,
    homeLabel,
    ...thirdLine,
  };
}

export function quickChipItems(words: {
  readonly nearYou: string;
  readonly emojiNear: string;
  readonly eveningMass: string;
  readonly emojiEvening: string;
  readonly sundayChip: string;
  readonly emojiSunday: string;
}) {
  return [
    { key: 'nearby', label: words.nearYou, emoji: words.emojiNear },
    { key: 'evening', label: words.eveningMass, emoji: words.emojiEvening },
    { key: 'sunday', label: words.sundayChip, emoji: words.emojiSunday },
  ];
}

export function filterActionLabel(activeCount: number, filterLabel: string, filterCountLabel: (n: number) => string) {
  return activeCount > 0 ? filterCountLabel(activeCount) : filterLabel;
}

export function visibleDirectoryRows(rows: readonly DirectoryRowModel[], locationDenied: boolean, locating: boolean) {
  const homeRow = rows.find(item => item.isHome) ?? null;
  if (locating) return { homeRow, rows: [] as readonly DirectoryRowModel[], showFooter: false };
  if (locationDenied) return { homeRow, rows: homeRow ? [homeRow] : [], showFooter: false };
  return { homeRow, rows, showFooter: rows.length > 0 };
}
