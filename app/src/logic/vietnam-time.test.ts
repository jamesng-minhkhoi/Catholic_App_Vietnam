import { describe, expect, it } from '@jest/globals';
import { toVietnamDate, toVietnamInstant, vietnamDateIso, vietnamMinutesOfDay } from './vietnam-time';

describe('Vietnam time helpers', () => {
  it('crosses midnight at UTC 17:00 without daylight saving time', () => {
    expect(vietnamDateIso(new Date('2026-12-30T16:59:59Z'))).toBe('2026-12-30');
    expect(vietnamDateIso(new Date('2026-12-30T17:00:00Z'))).toBe('2026-12-31');
    expect(vietnamDateIso(new Date('2026-12-30T17:30:00Z'))).toBe('2026-12-31');
    expect(vietnamDateIso(new Date('2026-07-01T17:00:00Z'))).toBe('2026-07-02');
  });

  it('returns the Vietnam calendar date and minutes of day', () => {
    expect(toVietnamDate(new Date('2026-12-30T10:30:00Z'))).toEqual({ year: 2026, month: 12, day: 30 });
    expect(vietnamMinutesOfDay(new Date('2026-12-30T10:30:00Z'))).toBe(17 * 60 + 30);
    expect(vietnamMinutesOfDay(new Date('2026-12-30T17:15:00Z'))).toBe(15);
  });

  it('converts Vietnam local date and time back to an instant', () => {
    expect(toVietnamInstant({ year: 2026, month: 12, day: 30 }, 17 * 60 + 30).toISOString()).toBe('2026-12-30T10:30:00.000Z');
    expect(toVietnamInstant({ year: 2026, month: 12, day: 31 }, 0).toISOString()).toBe('2026-12-30T17:00:00.000Z');
  });
});
