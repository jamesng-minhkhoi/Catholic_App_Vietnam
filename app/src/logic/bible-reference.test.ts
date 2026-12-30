import { describe, expect, it } from '@jest/globals';
import { parseBibleReference } from './bible-reference';

describe('parseBibleReference', () => {
  it('parses a book, chapter, and verse range', () => {
    expect(parseBibleReference('Ga 3,16-18')).toEqual({ book: 'Ga', chapter: 3, verseStart: 16, verseEnd: 18 });
    expect(parseBibleReference('1 Ga 2,12-17')).toEqual({ book: '1 Ga', chapter: 2, verseStart: 12, verseEnd: 17 });
    expect(parseBibleReference('1 Cô-rin-tô 13,4')).toEqual({ book: '1 Cô-rin-tô', chapter: 13, verseStart: 4, verseEnd: 4 });
  });

  it('parses a single verse, chapter only, and colon separator', () => {
    expect(parseBibleReference('Gio-an 3,16')).toEqual({ book: 'Gio-an', chapter: 3, verseStart: 16, verseEnd: 16 });
    expect(parseBibleReference('Tv 66')).toEqual({ book: 'Tv', chapter: 66, verseStart: null, verseEnd: null });
    expect(parseBibleReference('Ga 3:16-18')).toEqual({ book: 'Ga', chapter: 3, verseStart: 16, verseEnd: 18 });
    expect(parseBibleReference('  Đáp ca 2, 3 - 4 ')).toEqual({ book: 'Đáp ca', chapter: 2, verseStart: 3, verseEnd: 4 });
  });

  it('rejects malformed references and backwards ranges', () => {
    expect(parseBibleReference('')).toBeNull();
    expect(parseBibleReference('Ga')).toBeNull();
    expect(parseBibleReference('Ga x,16')).toBeNull();
    expect(parseBibleReference('Ga 0,16')).toBeNull();
    expect(parseBibleReference('Ga 3,18-16')).toBeNull();
    expect(parseBibleReference('Ga 3,')).toBeNull();
    expect(parseBibleReference('Ga 3,0')).toBeNull();
    expect(parseBibleReference('123 4,5')).toBeNull();
  });
});
