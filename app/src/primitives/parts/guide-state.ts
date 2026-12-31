export const GUIDE_ACTIONS = ['read', 'font', 'larger', 'back', 'calendar', 'churches'] as const;
export type GuideAction = typeof GUIDE_ACTIONS[number];
export type GuideStep = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type GuideEvent = { type: 'start' } | { type: 'dismiss' } | { type: 'complete'; action: GuideAction };

const next: Record<GuideAction, GuideStep> = { read: 2, font: 3, larger: 4, back: 5, calendar: 6, churches: 7 };

export function guideReducer(step: GuideStep, event: GuideEvent): GuideStep {
  if (event.type === 'start') return 1;
  if (event.type === 'dismiss') return 0;
  if (step === 0 || step === 7 || GUIDE_ACTIONS[step - 1] !== event.action) return step;
  return next[event.action];
}
