import { describe, expect, it } from '@jest/globals';
import { addDays, daysInMonth, formatDottedDate, fromIsoDate, fromMonthKey, isLeapYear, isSameDate, monthGrid, toIsoDate, toMonthKey, weekdayIndex } from './date';

describe('date helpers', () => {
  it('counts leap years and month lengths', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2027, 4)).toBe(30);
    expect(daysInMonth(2027, 12)).toBe(31);
    expect(daysInMonth(2027, 13)).toBe(0);
  });

  it('validates and converts ISO dates', () => {
    expect(toIsoDate({ year: 2026, month: 12, day: 30 })).toBe('2026-12-30');
    expect(fromIsoDate('2028-02-29')).toEqual({ year: 2028, month: 2, day: 29 });
    expect(fromIsoDate('2027-02-29')).toBeNull();
    expect(fromIsoDate('2026-2-3')).toBeNull();
    expect(fromIsoDate('2026-13-01')).toBeNull();
  });

  it('adds days across month ends, years, and leap days', () => {
    expect(addDays({ year: 2026, month: 12, day: 31 }, 1)).toEqual({ year: 2027, month: 1, day: 1 });
    expect(addDays({ year: 2028, month: 2, day: 28 }, 1)).toEqual({ year: 2028, month: 2, day: 29 });
    expect(addDays({ year: 2028, month: 2, day: 29 }, 1)).toEqual({ year: 2028, month: 3, day: 1 });
    expect(addDays({ year: 2027, month: 1, day: 1 }, -1)).toEqual({ year: 2026, month: 12, day: 31 });
    expect(isSameDate(addDays({ year: 2027, month: 3, day: 1 }, 0), { year: 2027, month: 3, day: 1 })).toBe(true);
  });

  it('indexes weekdays Monday first', () => {
    expect(weekdayIndex({ year: 2026, month: 12, day: 28 })).toBe(0);
    expect(weekdayIndex({ year: 2026, month: 12, day: 30 })).toBe(2);
    expect(weekdayIndex({ year: 2027, month: 1, day: 2 })).toBe(5);
    expect(weekdayIndex({ year: 2027, month: 1, day: 3 })).toBe(6);
  });

  it('builds a Monday-first month grid with blanks outside the month', () => {
    const december = monthGrid(2026, 12);
    expect(december).toHaveLength(5);
    expect(december[0]).toEqual([null, { year: 2026, month: 12, day: 1 }, { year: 2026, month: 12, day: 2 }, { year: 2026, month: 12, day: 3 }, { year: 2026, month: 12, day: 4 }, { year: 2026, month: 12, day: 5 }, { year: 2026, month: 12, day: 6 }]);
    expect(december[4]).toEqual([{ year: 2026, month: 12, day: 28 }, { year: 2026, month: 12, day: 29 }, { year: 2026, month: 12, day: 30 }, { year: 2026, month: 12, day: 31 }, null, null, null]);

    const february = monthGrid(2027, 2);
    expect(february).toHaveLength(4);
    expect(february[0][0]).toEqual({ year: 2027, month: 2, day: 1 });
    expect(february[3][6]).toEqual({ year: 2027, month: 2, day: 28 });

    const leapFebruary = monthGrid(2028, 2);
    expect(leapFebruary).toHaveLength(5);
    expect(leapFebruary[0][1]).toEqual({ year: 2028, month: 2, day: 1 });
    expect(leapFebruary[4][1]).toEqual({ year: 2028, month: 2, day: 29 });
  });

  it('formats dotted dates and month keys', () => {
    expect(formatDottedDate({ year: 2027, month: 1, day: 1 })).toBe('1.1');
    expect(formatDottedDate({ year: 2026, month: 12, day: 30 })).toBe('30.12');
    expect(toMonthKey(2026, 12)).toBe('2026-12');
    expect(fromMonthKey('2026-12')).toEqual({ year: 2026, month: 12 });
    expect(fromMonthKey('2026-13')).toBeNull();
    expect(fromMonthKey('bad')).toBeNull();
  });
});
