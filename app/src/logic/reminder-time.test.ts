import { describe, expect, it } from '@jest/globals';
import { isQuiet, validClockTime, clockLabel } from './reminder-time';

describe('quiet time', () => {
  const start = { hour: 22, minute: 0 };
  const end = { hour: 6, minute: 0 };
  it('includes midnight and the start but excludes the end', () => {
    expect(isQuiet({ hour: 22, minute: 0 }, start, end)).toBe(true);
    expect(isQuiet({ hour: 0, minute: 15 }, start, end)).toBe(true);
    expect(isQuiet({ hour: 5, minute: 59 }, start, end)).toBe(true);
    expect(isQuiet(end, start, end)).toBe(false);
    expect(isQuiet({ hour: 6, minute: 30 }, start, end)).toBe(false);
  });
  it('validates and formats time without permitting overflow', () => {
    expect(validClockTime({ hour: 24, minute: 0 })).toBe(false);
    expect(validClockTime({ hour: 6, minute: 60 })).toBe(false);
    expect(clockLabel({ hour: 6, minute: 5 })).toBe('06:05');
  });
});
