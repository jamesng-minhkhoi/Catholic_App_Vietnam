import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { createSampleRepositories } from './repositories/create-sample-repositories';
import type { Repositories } from './repositories/create-sample-repositories';

import { ChurchFilterProvider } from './hooks/church-filter-store';
import { PreferencesProvider } from './hooks/use-preferences';
import { createMemoryStorage, phoneStorage, type Storage } from '../services/storage';
import type { CalendarDate } from '../logic/date';
import { networkService, type NetworkService } from '../services/network';

const NetworkContext = createContext(networkService);
export const useNetwork = () => useContext(NetworkContext);

const DataContext = createContext<Repositories | null>(null);
const ResetContext = createContext<(() => Promise<void>) | null>(null);

export type DataProviderProps = {
  readonly storage?: Storage;
  readonly network?: NetworkService;
  readonly repositories?: Repositories;
  readonly children: ReactNode;
  readonly churchPreview?: boolean;
};

export function DataProvider({ network = networkService, repositories, storage, children, churchPreview = false }: DataProviderProps) {
  const backing = useMemo(() => storage ?? createMemoryStorage(), [storage]);
  const [revision, revise] = useState(0);
  const snapshot = useMemo(() => ({ value: repositories ?? createSampleRepositories(backing, churchPreview), revision }), [repositories, backing, revision, churchPreview]);
  const { value } = snapshot;
  const selection = useState<CalendarDate>();
  async function reset() {
    if (repositories) throw new Error('injected-repositories');
    await value.resetUserData();
    selection[1](undefined);
    revise(old => old + 1);
  }
  return (
    <NetworkContext.Provider value={network}>
      <DataContext.Provider value={value}>
        <ResetContext.Provider value={reset}>
        <PreferencesProvider key={snapshot.revision} repository={value.preferences}>
          <ChurchFilterProvider>
            <Selection.Provider value={selection}>{children}</Selection.Provider>
          </ChurchFilterProvider>
        </PreferencesProvider>
        </ResetContext.Provider>
      </DataContext.Provider>
    </NetworkContext.Provider>
  );
}

export function useResetUserData() {
  const value = useContext(ResetContext);
  if (!value) throw new Error('missing-reset-provider');
  return value;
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

export { useReminderNavigation } from './hooks/use-reminder-navigation';
