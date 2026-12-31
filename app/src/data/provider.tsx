import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { createSampleRepositories } from './repositories/create-sample-repositories';
import type { Repositories } from './repositories/create-sample-repositories';

import { PreferencesProvider } from './hooks/use-preferences';
import { phoneStorage, type Storage } from '../services/storage';
import type { CalendarDate } from '../logic/date';
import { networkService, type NetworkService } from '../services/network';

const NetworkContext = createContext(networkService);
export const useNetwork = () => useContext(NetworkContext);

const DataContext = createContext<Repositories | null>(null);

export type DataProviderProps = {
  readonly storage?: Storage;
  readonly network?: NetworkService;
  readonly repositories?: Repositories;
  readonly children: ReactNode;
};

export function DataProvider({ network = networkService, repositories, storage, children }: DataProviderProps) {
  const value = useMemo(() => repositories ?? createSampleRepositories(storage), [repositories, storage]);
  const selection = useState<CalendarDate>();
  return (
    <NetworkContext.Provider value={network}>
      <DataContext.Provider value={value}>
        <PreferencesProvider repository={value.preferences}>
          <Selection.Provider value={selection}>{children}</Selection.Provider>
        </PreferencesProvider>
      </DataContext.Provider>
    </NetworkContext.Provider>
  );
}

export function useRepositories(): Repositories {
  const value = useContext(DataContext);
  if (!value) throw new Error('missing-data-provider');
  return value;
}

export { useToday } from './hooks/use-today';

const Selection = createContext<ReturnType<typeof useState<CalendarDate | undefined>> | null>(null);
export function useSelection() {
  const value = useContext(Selection);
  if (!value) throw new Error('missing-selection');
  return value;
}

export { phoneStorage };
export { usePreferences } from './hooks/use-preferences';
