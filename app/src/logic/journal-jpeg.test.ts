import { expect, test } from '@jest/globals';
import { cleanJournalJpeg } from './journal-jpeg';
const marker = (id: number, bytes: number[]) => [0xff,id,0,bytes.length + 2,...bytes];
const frame = marker(0xc0,[8,0,12,0,12,1,1,0x11,0]);
const scan = [...marker(0xda,[1,1,0,0,63,0]), 2, 0xff, 0, 4, 0xff, 0xd0, 6];
const good = [0xff,0xd8,...frame,...scan,0xff,0xd9];
test('removes EXIF, XMP, ICC, IPTC, comments without altering the JPEG scan', () => {
  const tagged = [0xff,0xd8,...marker(0xe1,[69,120,105,102,0,0,1]),...marker(0xe1,[4,5]),...marker(0xe2,[6]),...marker(0xed,[7]),...marker(0xfe,[8]),...frame,...scan,0xff,0xd9];
  expect([...cleanJournalJpeg(Uint8Array.from(tagged))]).toEqual(good);
});
test('refuses invalid, oversized or trailing metadata encoder output', () => {
  expect(() => cleanJournalJpeg(Uint8Array.from(good.slice(0,-1)))).toThrow();
  expect(() => cleanJournalJpeg(Uint8Array.from([...good,1]))).toThrow();
  const oversized = [0xff,0xd8,...marker(0xc0,[8,8,1,0,1,1,1,0x11,0]),...scan,0xff,0xd9];
  expect(() => cleanJournalJpeg(Uint8Array.from(oversized))).toThrow('journal-photo-dimensions');
});
