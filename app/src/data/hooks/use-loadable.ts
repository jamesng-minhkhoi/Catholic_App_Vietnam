import { useEffect, useState } from 'react';

export type Loadable<T> =
  | { readonly status: 'loading'; readonly data: null }
  | { readonly status: 'ready'; readonly data: T }
  | { readonly status: 'missing'; readonly data: null }
  | { readonly status: 'error'; readonly data: null; readonly message: string };

type LoadState<T> = {
  readonly load: () => Promise<T | null>;
  readonly value: Loadable<T>;
};

const loadingState = { status: 'loading', data: null } as const;

export function useLoadable<T>(load: () => Promise<T | null>): Loadable<T> {
  const [state, setState] = useState<LoadState<T>>({ load, value: loadingState });

  useEffect(() => {
    let active = true;
    load().then(
      (data) => {
        if (!active) return;
        setState({ load, value: data === null ? { status: 'missing', data: null } : { status: 'ready', data } });
      },
      (error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : 'unknown-error';
        setState({ load, value: { status: 'error', data: null, message } });
      },
    );
    return () => {
      active = false;
    };
  }, [load]);

  return state.load === load ? state.value : loadingState;
}
