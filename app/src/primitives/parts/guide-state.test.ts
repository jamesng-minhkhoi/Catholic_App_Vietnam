import { expect, test } from '@jest/globals';
import { GUIDE_ACTIONS, guideReducer, type GuideStep } from './guide-state';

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
