import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';

type Listener = () => void;
const listeners = new Set<Listener>();
let current: boolean | null = null;
let subscription: ReturnType<typeof AccessibilityInfo.addEventListener> | undefined;
let generation = 0;

function publish(value: boolean) {
  if (current === value) return;
  current = value;
  listeners.forEach(listener => listener());
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    const started = ++generation;
    let eventSeen = false;
    subscription = AccessibilityInfo.addEventListener('screenReaderChanged', value => {
      eventSeen = true;
      if (started === generation) publish(value);
    });
    void Promise.resolve().then(() => AccessibilityInfo.isScreenReaderEnabled()).then(value => {
      if (started === generation && !eventSeen && typeof value === 'boolean') publish(value);
    }).catch(() => { /* Unknown stays null; never force an inaccessible map. */ });
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      generation++;
      subscription?.remove();
      subscription = undefined;
      current = null;
    }
  };
}

function snapshot() { return current; }

/** Native OS state; null while unknown so the accessible path can fail closed. One subscription. */
export function useScreenReaderStatus(): boolean | null {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
