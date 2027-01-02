import { Easing, useReducedMotion, withTiming, type WithTimingConfig } from 'react-native-reanimated';

import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';
import { tokens } from './tokens.generated';

export const mainCurve = Easing.bezier(
  tokens.motion.easeMain[0],
  tokens.motion.easeMain[1],
  tokens.motion.easeMain[2],
  tokens.motion.easeMain[3],
);

export const swapCurve = Easing.inOut(Easing.ease);

export type DurationName =
  | 'press'
  | 'release'
  | 'quick'
  | 'fast'
  | 'resize'
  | 'medium'
  | 'slow'
  | 'verySlow'
  | 'stagger';

export const durations: Record<DurationName, number> = {
  press: tokens.motion.pressMs,
  release: tokens.motion.releaseMs,
  quick: tokens.motion.quickMs,
  fast: tokens.motion.fastMs,
  resize: tokens.motion.resizeMs,
  medium: tokens.motion.mediumMs,
  slow: tokens.motion.slowMs,
  verySlow: tokens.motion.verySlowMs,
  stagger: tokens.motion.staggerMs,
};

export const motion = {
  ...tokens.motion,
  ...durations,
  curve: mainCurve,
  swapCurve,
} as const;

export type MotionTiming = {
  duration?: number;
  easing?: (value: number) => number;
};

export function timingConfig(duration: DurationName | number = 'fast', curve = mainCurve): WithTimingConfig {
  return {
    duration: typeof duration === 'number' ? duration : durations[duration],
    easing: curve,
  };
}

export function tokenTiming(toValue: number, duration: DurationName | number = 'fast', curve = mainCurve) {
  return withTiming(toValue, timingConfig(duration, curve));
}

// Reanimated reports the setting at startup. Listen for live OS changes with one native subscription.
const motionListeners = new Set<() => void>();
let observedMotion: boolean | undefined;
let motionSubscription: ReturnType<typeof AccessibilityInfo.addEventListener> | undefined;
function subscribeMotion(listener: () => void) {
  motionListeners.add(listener);
  if (motionListeners.size === 1) {
    motionSubscription = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      observedMotion = value;
      motionListeners.forEach(notify => notify());
    });
  }
  return () => {
    motionListeners.delete(listener);
    if (!motionListeners.size) { motionSubscription?.remove(); motionSubscription = undefined; observedMotion = undefined; }
  };
}
const motionSnapshot = () => observedMotion;

export function useReducedMotionSafe(): boolean {
  const startup = useReducedMotion();
  const live = useSyncExternalStore(subscribeMotion, motionSnapshot, motionSnapshot);
  return live ?? startup ?? false;
}
