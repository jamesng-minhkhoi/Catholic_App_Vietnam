import type { Diocese } from '../contracts/dioceses';
import type { ChurchFilter, DayFilter, FilterKey, PlaceFilter, TimeOfDayFilter } from '../../logic/church-filter';
import { shortProvinceForChip, shortProvinceForRow } from '../../logic/church-format';
import { activeFilterKeys } from '../../logic/church-filter-options';

export type FilterWordSet = {
  readonly filterAllPlaces: string;
  readonly nearYou: string;
  readonly filterAll: string;
  readonly filterToday: string;
  readonly filterWeekday: string;
  readonly filterSaturday: string;
  readonly sundayChip: string;
  readonly filterMorning: string;
  readonly filterAfternoon: string;
  readonly filterEvening: string;
  readonly removeFilter: (name: string) => string;
  readonly provinceShortHcm: string;
  readonly provinceRowHcm: string;
};

export function provinceRowLabel(province: string, words: FilterWordSet): string {
  return shortProvinceForRow(province, words.provinceRowHcm);
}

export function provinceChipLabel(province: string, words: FilterWordSet): string {
  return shortProvinceForChip(province, words.provinceShortHcm, words.provinceRowHcm);
}

export function dioceseName(dioceseId: string, dioceses: readonly Diocese[]): string | null {
  const match = dioceses.find(item => item.id === dioceseId);
  return match ? match.nameVi : null;
}

export function dioceseRowLabel(dioceseId: string, dioceses: readonly Diocese[], words: FilterWordSet): string {
  const name = dioceseName(dioceseId, dioceses);
  return name ? provinceRowLabel(name, words) : words.filterAllPlaces;
}

export function placeValueLabel(place: PlaceFilter, dioceses: readonly Diocese[], words: FilterWordSet): string {
  if (place.kind === 'all') return words.filterAllPlaces;
  if (place.kind === 'nearby') return words.nearYou;
  if (place.kind === 'province') return provinceRowLabel(place.province, words);
  if (place.kind === 'ward') return place.ward;
  return dioceseRowLabel(place.dioceseId, dioceses, words);
}

export function dayLabel(day: DayFilter, words: FilterWordSet): string {
  if (day === 'today') return words.filterToday;
  if (day === 'weekday') return words.filterWeekday;
  if (day === 'saturday') return words.filterSaturday;
  if (day === 'sunday') return words.sundayChip;
  return words.filterAll;
}

export function timeLabel(time: TimeOfDayFilter, words: FilterWordSet): string {
  if (time === 'morning') return words.filterMorning;
  if (time === 'afternoon') return words.filterAfternoon;
  if (time === 'evening') return words.filterEvening;
  return words.filterAll;
}

export type ActiveChipDescriptor = {
  readonly key: FilterKey;
  readonly label: string;
  readonly spokenLabel: string;
};

function placeChipDescriptor(place: PlaceFilter, dioceses: readonly Diocese[], words: FilterWordSet): ActiveChipDescriptor {
  if (place.kind === 'province') {
    const full = provinceRowLabel(place.province, words);
    return { key: 'place', label: provinceChipLabel(place.province, words), spokenLabel: words.removeFilter(full) };
  }
  if (place.kind === 'ward') {
    const full = `${place.ward}, ${provinceRowLabel(place.province, words)}`;
    return { key: 'place', label: place.ward, spokenLabel: words.removeFilter(full) };
  }
  if (place.kind === 'diocese') {
    const full = dioceseRowLabel(place.dioceseId, dioceses, words);
    return { key: 'place', label: full, spokenLabel: words.removeFilter(full) };
  }
  return { key: 'place', label: words.nearYou, spokenLabel: words.removeFilter(words.nearYou) };
}

function chipForKey(key: FilterKey, filter: ChurchFilter, dioceses: readonly Diocese[], words: FilterWordSet): ActiveChipDescriptor {
  if (key === 'place') return placeChipDescriptor(filter.place, dioceses, words);
  if (key === 'day') {
    const text = dayLabel(filter.day, words);
    return { key, label: text, spokenLabel: words.removeFilter(text) };
  }
  if (key === 'timeOfDay') {
    const text = timeLabel(filter.timeOfDay, words);
    return { key, label: text, spokenLabel: words.removeFilter(text) };
  }
  const text = key === 'language' ? filter.language : filter.kind;
  return { key, label: text, spokenLabel: words.removeFilter(text) };
}

export function buildFilterChips(filter: ChurchFilter, dioceses: readonly Diocese[], words: FilterWordSet): ActiveChipDescriptor[] {
  return activeFilterKeys(filter).map(key => chipForKey(key, filter, dioceses, words));
}

export function filterValueName(key: FilterKey, filter: ChurchFilter, dioceses: readonly Diocese[], words: FilterWordSet): string {
  if (key === 'place') return placeValueLabel(filter.place, dioceses, words);
  if (key === 'day') return dayLabel(filter.day, words);
  if (key === 'timeOfDay') return timeLabel(filter.timeOfDay, words);
  return key === 'language' ? filter.language : filter.kind;
}
