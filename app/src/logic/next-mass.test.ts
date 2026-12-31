import { describe, expect, it } from '@jest/globals';
import type { MassTimetable } from './next-mass';
import { nextMass, timetableFromSchedules } from './next-mass';

const timetable: MassTimetable = {
  weekday: ['17:30', '19:00'],
  saturday: ['18:00'],
  sunday: ['06:00', '08:00', '17:30'],
};

describe('nextMass', () => {
  it('keeps the countdown at zero throughout the Mass minute', () => {
    expect(nextMass(timetable, new Date('2026-12-30T10:30:45Z'))?.minutesUntil).toBe(0);
  });

  it('finds the next Mass later today', () => {
    const now = new Date('2026-12-30T09:00:00Z');
    expect(nextMass(timetable, now)).toEqual({
      date: '2026-12-30',
      time: '17:30',
      minutesUntil: 90,
      isToday: true,
    });
  });

  it('returns the current minute Mass and skips to the next one after it', () => {
    expect(nextMass(timetable, new Date('2026-12-30T12:00:00Z'))).toEqual({
      date: '2026-12-30',
      time: '19:00',
      minutesUntil: 0,
      isToday: true,
    });
    expect(nextMass(timetable, new Date('2026-12-30T12:01:00Z'))).toEqual({
      date: '2026-12-31',
      time: '17:30',
      minutesUntil: 22 * 60 + 29,
      isToday: false,
    });
  });

  it('rolls from weekday to Saturday and Sunday rules', () => {
    expect(nextMass(timetable, new Date('2027-01-01T13:00:00Z'))).toEqual({
      date: '2027-01-02',
      time: '18:00',
      minutesUntil: 22 * 60,
      isToday: false,
    });
    expect(nextMass(timetable, new Date('2027-01-02T13:00:00Z'))).toEqual({
      date: '2027-01-03',
      time: '06:00',
      minutesUntil: 10 * 60,
      isToday: false,
    });
    expect(nextMass(timetable, new Date('2027-01-03T11:00:00Z'))).toEqual({
      date: '2027-01-04',
      time: '17:30',
      minutesUntil: 23 * 60 + 30,
      isToday: false,
    });
  });

  it('uses special day times instead of the weekly timetable', () => {
    const withSpecial: MassTimetable = {
      ...timetable,
      specialDays: [
        { date: '2026-12-31', times: ['09:00', '16:00'] },
        { date: '2027-01-02', times: [] },
      ],
    };
    expect(nextMass(withSpecial, new Date('2026-12-30T13:00:00Z'))).toEqual({
      date: '2026-12-31',
      time: '09:00',
      minutesUntil: 13 * 60,
      isToday: false,
    });
    expect(nextMass(withSpecial, new Date('2026-12-31T03:00:00Z'))).toEqual({
      date: '2026-12-31',
      time: '16:00',
      minutesUntil: 6 * 60,
      isToday: true,
    });
    expect(nextMass(withSpecial, new Date('2027-01-01T13:00:00Z'))).toEqual({
      date: '2027-01-03',
      time: '06:00',
      minutesUntil: 34 * 60,
      isToday: false,
    });
  });

  it('ignores invalid times and returns null when nothing is scheduled', () => {
    expect(nextMass({ weekday: ['bad', '18:00'], saturday: [], sunday: [] }, new Date('2026-12-30T09:00:00Z'))).toEqual({
      date: '2026-12-30',
      time: '18:00',
      minutesUntil: 120,
      isToday: true,
    });
    expect(nextMass({ weekday: [], saturday: [], sunday: [] }, new Date('2026-12-30T09:00:00Z'))).toBeNull();
  });

  it('builds a timetable from schedule ids', () => {
    const built = timetableFromSchedules([
      { id: 'sch-a-weekday', times: ['17:30'] },
      { id: 'sch-a-sat', times: ['18:00'] },
      { id: 'sch-a-sun', times: ['06:00'] },
    ]);
    expect(built.weekday).toEqual(['17:30']);
    expect(built.saturday).toEqual(['18:00']);
    expect(built.sunday).toEqual(['06:00']);
  });
});
