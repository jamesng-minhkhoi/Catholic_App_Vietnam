import { foldVietnamese, searchWords } from './search';

type SearchChurch = { nameVi: string; addressVi: string; wardVi: string; provinceVi: string; patronVi: string | null; searchAliases?: readonly string[] };
type MapChurch = { sample: boolean; coords: { sample: boolean; lat: number; lng: number } };

/** Match whole folded words and every meaningful term; generic place prefixes are optional. */
export function churchMatchesQuery(church: SearchChurch, query: string): boolean {
  const folded = foldVietnamese(query);
  if (!folded) return true;
  const stripped = folded.replace(/^(nha tho|giao xu|giao ho)(?: |$)/, '');
  const terms = searchWords(stripped);
  const text = [church.nameVi, church.addressVi, church.wardVi, church.provinceVi, church.patronVi ?? '', ...(church.searchAliases ?? [])].join(' ');
  const available = new Set(searchWords(text));
  return terms.every(term => available.has(term) || (!/^\d+$/.test(term) && term.length >= 2 && [...available].some(word => word.startsWith(term))));
}

export function churchPreviewName(name: string): string {
  return name.split(' (')[0];
}

export function churchPreviewStreet(address: string): string {
  return address.split(',')[0].trim();
}

export function pinHomeChurch<T extends { id: string }>(rows: readonly T[], homeChurchId?: string | null): readonly T[] {
  const home = rows.find(row => row.id === homeChurchId);
  return home ? [home, ...rows.filter(row => row.id !== home.id)] : rows;
}

export function verifiedMapChurches<T extends MapChurch>(rows: readonly T[]): readonly T[] {
  return rows.filter(({ sample, coords }) => !sample && !coords.sample &&
    Number.isFinite(coords.lat) && Number.isFinite(coords.lng) &&
    Math.abs(coords.lat) <= 90 && Math.abs(coords.lng) <= 180);
}

export function distanceBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const radians = Math.PI / 180;
  const x = Math.sin((b.lat - a.lat) * radians / 2) ** 2 +
    Math.cos(a.lat * radians) * Math.cos(b.lat * radians) * Math.sin((b.lng - a.lng) * radians / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(x)));
}
