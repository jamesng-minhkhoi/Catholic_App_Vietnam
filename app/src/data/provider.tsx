import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import { createSampleRepositories } from './repositories/create-sample-repositories';
import type { Repositories } from './repositories/create-sample-repositories';

import { networkService, type NetworkService } from '../services/network';

const NetworkContext = createContext(networkService);
export const useNetwork = () => useContext(NetworkContext);

const DataContext = createContext<Repositories | null>(null);

export type DataProviderProps = {
  readonly network?: NetworkService;
  readonly repositories?: Repositories;
  readonly children: ReactNode;
};

export function DataProvider({ network = networkService, repositories, children }: DataProviderProps) {
  const value = useMemo(() => repositories ?? createSampleRepositories(), [repositories]);
  return (
    <NetworkContext.Provider value={network}>
      <DataContext.Provider value={value}>{children}</DataContext.Provider>
    </NetworkContext.Provider>
  );
}

export function useRepositories(): Repositories {
  const value = useContext(DataContext);
  if (!value) throw new Error('missing-data-provider');
  return value;
}

export { useToday } from './hooks/use-today';
