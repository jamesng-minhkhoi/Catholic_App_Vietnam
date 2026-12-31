import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import { createSampleRepositories } from './repositories/create-sample-repositories';
import type { Repositories } from './repositories/create-sample-repositories';

const DataContext = createContext<Repositories | null>(null);

export type DataProviderProps = {
  readonly repositories?: Repositories;
  readonly children: ReactNode;
};

export function DataProvider({ repositories, children }: DataProviderProps) {
  const value = useMemo(() => repositories ?? createSampleRepositories(), [repositories]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useRepositories(): Repositories {
  const value = useContext(DataContext);
  if (!value) throw new Error('missing-data-provider');
  return value;
}

export { useToday } from './hooks/use-today';
