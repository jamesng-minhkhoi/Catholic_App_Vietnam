import { expect, test } from '@jest/globals';
import { GUIDE_ACTIONS, guideReducer, guideRouteMatches, isWrongGuideTab, type GuideStep } from './guide-state';

test('guide advances only for the currently expected real action', () => {
  let step: GuideStep = guideReducer(0, { type: 'start' });
  expect(step).toBe(1);
  expect(guideReducer(step, { type: 'complete', action: 'churches' })).toBe(1);
  for (const action of GUIDE_ACTIONS) {
    const previous = step;
    step = guideReducer(step, { type: 'complete', action });
    expect(step).toBe(previous + 1);
    expect(guideReducer(step, { type: 'complete', action })).toBe(step);
  }
  expect(step).toBe(7);
  expect(guideReducer(step, { type: 'dismiss' })).toBe(0);
  expect(guideReducer(0, { type: 'start' })).toBe(1);
});

test('dismiss interrupts a partially completed guide and a new start resets progress', () => {
  expect(guideReducer(3, { type: 'dismiss' })).toBe(0);
  expect(guideReducer(6, { type: 'start' })).toBe(1);
});

test('guide route rules preserve expected screen and dismiss abandoned routes', () => {
  expect(guideRouteMatches(0, '/saved')).toBe(true);
  const routes = ['/', '/readings/2027-01-01', '/text-settings', '/readings/2027-01-01', '/', '/calendar', '/churches'];
  routes.forEach((route, i) => {
    expect(guideRouteMatches((i+1) as GuideStep, route)).toBe(true);
    expect(guideRouteMatches((i+1) as GuideStep, '/bible')).toBe(false);
  });
});

test('wrong tab cancels immediately, expected target tab remains valid during arrival', () => {
  expect(isWrongGuideTab(5, '/bible')).toBe(true);
  expect(isWrongGuideTab(5, '/calendar')).toBe(false);
  expect(isWrongGuideTab(6, '/churches')).toBe(false);
  expect(isWrongGuideTab(6, '/more')).toBe(true);
  expect(isWrongGuideTab(1, '/more')).toBe(false);
});
