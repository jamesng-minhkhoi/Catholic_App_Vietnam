import { AppState } from 'react-native';

/** Calls back each time the app comes to the front. Returns the way to stop. */
export function onForeground(listener: () => void): () => void {
  const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'active') listener();
  });
  return () => subscription.remove();
}
