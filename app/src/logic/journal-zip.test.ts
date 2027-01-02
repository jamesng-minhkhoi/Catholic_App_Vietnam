import { expect, test } from '@jest/globals';
import { JournalZip } from './journal-zip';
test('writes a store-only ZIP with matching checksums, offsets and safe names', async () => {
  const parts: Uint8Array[] = []; const zip = new JournalZip(async bytes => { parts.push(bytes); });
  await zip.file('journal.json', Uint8Array.from([49,50,51,52,53,54,55,56,57]));
  await zip.file('photos/visit-a.jpg', Uint8Array.from([0xff,0xd8,0xff,0xd9]));
  await expect(zip.file('../outside.jpg', new Uint8Array())).rejects.toThrow();
  await expect(zip.file('journal.json', new Uint8Array())).rejects.toThrow();
  await zip.finish();
  const view = (index: number) => new DataView(parts[index].buffer, parts[index].byteOffset, parts[index].byteLength);
  expect(view(0).getUint32(0, true)).toBe(0x04034b50);
  expect(view(0).getUint32(14, true)).toBe(0xcbf43926);
  expect(view(6).getUint32(0, true)).toBe(0x02014b50);
  expect(view(8).getUint32(42, true)).toBe(parts[0].length+parts[1].length+parts[2].length);
  expect(view(10).getUint32(0, true)).toBe(0x06054b50);
  expect(view(10).getUint16(10, true)).toBe(2);
});
