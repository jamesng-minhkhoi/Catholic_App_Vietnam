import { guideReducer, type GuideEvent, type GuideStep } from './guide-state';

let step: GuideStep = 0;
const listeners = new Set<() => void>();

export function getGuideStep() { return step; }
export function subscribeGuide(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function dispatchGuide(event: GuideEvent) {
  const next = guideReducer(step, event);
  if (next === step) return;
  step = next;
  listeners.forEach(listener => listener());
}
