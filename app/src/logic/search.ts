const COMBINING_MARKS = /[\u0300-\u036f]/g;
const NON_SEARCH_CHARS = /[^a-z0-9]+/g;

export function foldVietnamese(text: string): string {
  return text
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(NON_SEARCH_CHARS, ' ')
    .trim();
}

export function matchesSearch(text: string, query: string): boolean {
  const needle = foldVietnamese(query);
  if (needle.length === 0) return false;
  return foldVietnamese(text).includes(needle);
}

export function searchWords(query: string): readonly string[] {
  const folded = foldVietnamese(query);
  return folded.length === 0 ? [] : folded.split(' ');
}
