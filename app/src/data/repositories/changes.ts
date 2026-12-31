export type Subscribe = (listener: () => void) => () => void;

export function createChanges() {
  const listeners = new Set<() => void>();
  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    notify() {
      listeners.forEach((listener) => listener());
    },
  };
}
