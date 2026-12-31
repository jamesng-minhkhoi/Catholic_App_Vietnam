import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { useToday } from '../use-today';

describe('useToday', () => {
  beforeEach(() => { jest.useFakeTimers(); });
  afterEach(() => { jest.useRealTimers(); });

  test('moves to the next day after midnight in Vietnam, without reopening the app', async () => {
    jest.setSystemTime(new Date('2026-12-31T16:59:30Z'));
    const { result } = await renderHook(() => useToday());
    expect(result.current).toEqual({ year: 2026, month: 12, day: 31 });
    await act(async () => { jest.advanceTimersByTime(60_000); });
    expect(result.current).toEqual({ year: 2027, month: 1, day: 1 });
  });
});
