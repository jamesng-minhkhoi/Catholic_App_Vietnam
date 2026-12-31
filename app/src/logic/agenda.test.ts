import { expect, test } from '@jest/globals';
import { adjacentMonth, agendaDates, nextFeast, weeksFor } from './agenda';

test.each([[2021, 2, 4], [2026, 12, 5], [2026, 8, 6]])('weeks in %i-%i', (year, month, count) => {
  const date = { year, month, day: 1 };
  expect(weeksFor(date, false)).toHaveLength(count);
  expect(weeksFor(date, true).flat().filter(Boolean)).toHaveLength(count * 7);
});

test('agenda crosses December and includes all January', () => {
  const date = { year: 2026, month: 12, day: 31 };
  const jan = { year: 2027, month: 1, day: 1 };
  expect(adjacentMonth(jan, false)).toEqual(date);
  expect(agendaDates(date)).toEqual([date, ...Array.from({ length: 31 }, (_, i) => ({ ...jan, day: i + 1 }))]);
  expect(nextFeast(date, [{ date: '2026-12-31', isGreatFeast: true },
    { date: '2027-01-01', isGreatFeast: false }])).toBeUndefined();
});
