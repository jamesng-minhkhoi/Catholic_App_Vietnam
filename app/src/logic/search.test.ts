import { describe, expect, it } from '@jest/globals';
import { foldVietnamese, matchesSearch, searchWords } from './search';

describe('Vietnamese search', () => {
  it('folds accents, đ, case, and punctuation', () => {
    expect(foldVietnamese('Đức Mẹ')).toBe('duc me');
    expect(foldVietnamese('Giáo xứ Mẫu')).toBe('giao xu mau');
    expect(foldVietnamese('Gio-an')).toBe('gio an');
    expect(foldVietnamese('Đệ-nhị-luật')).toBe('de nhi luat');
    expect(foldVietnamese('1 Ga 2,12-17')).toBe('1 ga 2 12 17');
  });

  it('matches accented and unaccented queries', () => {
    expect(matchesSearch('Giáo xứ Mẫu A', 'giao xu mau')).toBe(true);
    expect(matchesSearch('Giáo xứ Mẫu A', 'GIAO XU')).toBe(true);
    expect(matchesSearch('Giáo xứ Mẫu A', 'duc me')).toBe(false);
    expect(matchesSearch('Yêu thương', 'yeu thuong')).toBe(true);
    expect(matchesSearch('Yêu thương', 'yêu thương')).toBe(true);
    expect(matchesSearch('Gio-an 3,16', 'ga 3 16')).toBe(false);
    expect(matchesSearch('Gio-an 3,16', 'gio an 3 16')).toBe(true);
    expect(matchesSearch('Anything', '   ')).toBe(false);
  });

  it('splits a folded query into words', () => {
    expect(searchWords('  Yêu   thương ')).toEqual(['yeu', 'thuong']);
    expect(searchWords('   ')).toEqual([]);
  });
});
