import type { Church } from '../contracts/churches';
import {
  EMPTY_CHURCH_FILTER,
  hasScheduleFilter,
  matchingTimesForChurch,
  type ChurchFilter,
  type QuickChipKey,
} from '../../logic/church-filter';
import { formatCardMeta, formatWard, hasRealCoords } from '../../logic/church-format';
import { distanceBetween } from '../../logic/church-search';
import { formatCardDistanceKm } from '../../logic/distance';
import { nextMass, timetableFromSchedules } from '../../logic/next-mass';
import type { Coordinates } from '../../services/links';

export type ChurchThirdLine = {
  readonly kind: 'next' | 'tonight' | 'times' | 'unknown';
  readonly times: readonly string[];
  readonly firstTime: string | null;
};

export type DirectoryRowModel = {
  readonly church: Church;
  readonly displayWard: string;
  readonly distanceLabel: string | null;
  readonly displayMeta: string;
  readonly thirdLine: ChurchThirdLine;
  readonly isFirstResult: boolean;
  readonly isHome: boolean;
};

export { placeFilterFromPlace, sortProvincesForPicker } from '../../logic/church-filter-options';

export function quickChipFilter(chip: QuickChipKey): ChurchFilter {
  if (chip === 'nearby') return { ...EMPTY_CHURCH_FILTER, place: { kind: 'nearby' } };
  if (chip === 'evening') return { ...EMPTY_CHURCH_FILTER, day: 'today', timeOfDay: 'evening' };
  if (chip === 'sunday') return { ...EMPTY_CHURCH_FILTER, day: 'sunday' };
  return EMPTY_CHURCH_FILTER;
}

export type MapDecisionInput = {
  readonly available: boolean;
  readonly guideStep: number;
  readonly hasActiveFilter: boolean;
  readonly locationDenied: boolean;
  readonly onlyUnknown: boolean;
  readonly stayOnList: boolean;
  readonly hasMapChurches: boolean;
};

export function mapButtonAllowed(input: MapDecisionInput): boolean {
  return input.available && input.guideStep !== 7 && !input.hasActiveFilter &&
    !input.locationDenied && !input.onlyUnknown && input.hasMapChurches;
}

export function mapAllowed(input: MapDecisionInput): boolean {
  return mapButtonAllowed(input) && !input.stayOnList;
}

export function computeThirdLine(church: Church, filter: ChurchFilter, quickChip: QuickChipKey, now: Date): ChurchThirdLine {
  if (church.scheduleStatus !== 'verified') return { kind: 'unknown', times: [], firstTime: null };
  if (quickChip === 'evening') {
    const times = matchingTimesForChurch(church, filter, now);
    return times.length > 0 ? { kind: 'tonight', times, firstTime: times[0] } : { kind: 'unknown', times: [], firstTime: null };
  }
  if (hasScheduleFilter(filter)) {
    const times = matchingTimesForChurch(church, filter, now);
    return times.length > 0 ? { kind: 'times', times, firstTime: times[0] } : { kind: 'unknown', times: [], firstTime: null };
  }
  const upcoming = nextMass(timetableFromSchedules(church.schedules), now);
  if (!upcoming) return { kind: 'unknown', times: [], firstTime: null };
  return { kind: 'next', times: [upcoming.time], firstTime: upcoming.time };
}

export function toDirectoryRowModel(
  church: Church,
  index: number,
  homeChurchId: string | null,
  filter: ChurchFilter,
  quickChip: QuickChipKey,
  now: Date,
  userCoords: Coordinates | null,
): DirectoryRowModel {
  const ward = formatWard(church.wardVi, church.addressVi);
  const distanceLabel = userCoords && hasRealCoords(church.coords)
    ? formatCardDistanceKm(distanceBetween(userCoords, church.coords)).replace(' ', '\u00A0')
    : null;
  return {
    church,
    displayWard: ward,
    distanceLabel,
    displayMeta: formatCardMeta(ward, distanceLabel),
    thirdLine: computeThirdLine(church, filter, quickChip, now),
    isFirstResult: index === 0,
    isHome: church.id === homeChurchId,
  };
}
