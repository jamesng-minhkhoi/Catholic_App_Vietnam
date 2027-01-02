import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { EMPTY_CHURCH_FILTER, type ChurchFilter, type QuickChipKey } from '../../logic/church-filter';
import type { Coordinates } from '../../services/links';

export type ChurchFilterState = {
  readonly filter: ChurchFilter;
  readonly quickChip: QuickChipKey;
  readonly appliedFromSheet: boolean;
  readonly onlyUnknown: boolean;
  readonly stayOnList: boolean;
  readonly userCoords: Coordinates | null;
  readonly locationDenied: boolean;
};

export const INITIAL_CHURCH_FILTER_STATE: ChurchFilterState = {
  filter: EMPTY_CHURCH_FILTER,
  quickChip: '',
  appliedFromSheet: false,
  onlyUnknown: false,
  stayOnList: true,
  userCoords: null,
  locationDenied: false,
};

type StatePatch = Partial<ChurchFilterState> | ((previous: ChurchFilterState) => Partial<ChurchFilterState>);

type ContextValue = {
  readonly state: ChurchFilterState;
  readonly update: (patch: StatePatch) => void;
  readonly reset: () => void;
};

const ChurchFilterContext = createContext<ContextValue | null>(null);

/** Session-only church filter state: survives opening a church detail, resets on app restart. */
export function ChurchFilterProvider({ children }: { readonly children: ReactNode }) {
  const [state, setState] = useState<ChurchFilterState>(INITIAL_CHURCH_FILTER_STATE);
  const update = useCallback((patch: StatePatch) => {
    setState(previous => ({ ...previous, ...(typeof patch === 'function' ? patch(previous) : patch) }));
  }, []);
  const reset = useCallback(() => {
    setState(previous => ({ ...INITIAL_CHURCH_FILTER_STATE, userCoords: previous.userCoords, stayOnList: previous.stayOnList }));
  }, []);
  const value = useMemo(() => ({ state, update, reset }), [state, update, reset]);
  return <ChurchFilterContext.Provider value={value}>{children}</ChurchFilterContext.Provider>;
}

export function useChurchFilterState(): ContextValue {
  const value = useContext(ChurchFilterContext);
  if (!value) throw new Error('missing-church-filter-provider');
  return value;
}
