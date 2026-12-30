import { describe, expect, it } from '@jest/globals';
import { isValidTime, minutesToTime, normalizeTime, parseTimeToMinutes } from './time';

describe('time helpers', () => {
  it('parses valid times into minutes', () => {
    expect(parseTimeToMinutes('00:00')).toBe(0);
    expect(parseTimeToMinutes('6:05')).toBe(365);
    expect(parseTimeToMinutes('17:30')).toBe(1050);
    expect(parseTimeToMinutes('23:59')).toBe(1439);
  });

  it('rejects invalid times', () => {
    expect(isValidTime('24:00')).toBe(false);
    expect(isValidTime('12:60')).toBe(false);
    expect(isValidTime('1730')).toBe(false);
    expect(isValidTime('')).toBe(false);
  });

  it('formats and normalizes times', () => {
    expect(minutesToTime(0)).toBe('00:00');
    expect(minutesToTime(365)).toBe('06:05');
    expect(minutesToTime(1440)).toBe('00:00');
    expect(minutesToTime(-30)).toBe('23:30');
    expect(normalizeTime('6:05')).toBe('06:05');
    expect(normalizeTime('bad')).toBeNull();
  });
});
