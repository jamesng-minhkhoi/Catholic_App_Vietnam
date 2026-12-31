import { expect, test } from '@jest/globals';

import { splitVerses } from '../verse-split';

const verses = [
  { number: 12, text: 'First verse' },
  { number: 13, text: 'Second verse continues', marked: true, chosen: true },
  { number: 14, text: 'Last' },
];

test('a verse crossing line two keeps its attributes and one number', () => {
  const lines = ['¹²\u202fFirst', 'verse ¹³\u202fSecond ', 'verse continues ¹⁴\u202fLast'];
  const { head, tail } = splitVerses(verses, lines.map(text => ({ text })));
  expect(head).toEqual([verses[0], { ...verses[1], text: 'Second' }]);
  expect(tail).toEqual([{ ...verses[1], text: 'verse continues', continued: true }, verses[2]]);
});

test('missing or unusable measurements preserve the whole paragraph', () => {
  const whole = { head: verses, tail: [] };
  expect(splitVerses(verses, [])).toEqual(whole);
  expect(splitVerses(verses, Array(3).fill({ text: '' }))).toEqual(whole);
});
