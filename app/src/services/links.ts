import * as Linking from 'expo-linking';

export type Coordinates = {
  readonly lat: number;
  readonly lng: number;
};

export function mapsUrl(coords: Coordinates): string {
  if (!isValidCoordinates(coords)) throw new Error('invalid-coordinates');
  return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
}

export function directionsUrl(coords: Coordinates): string {
  if (!isValidCoordinates(coords)) throw new Error('invalid-coordinates');
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${coords.lat},${coords.lng}`)}`;
}

export function phoneUrl(phone: string): string | null {
  const cleaned = phone.trim().replace(/[^\d+]/g, '');
  const digits = cleaned.replace(/\+/g, '');
  if (digits.length < 3) return null;
  return `tel:${cleaned}`;
}

export function webUrl(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function openMaps(coords: Coordinates): Promise<void> {
  await Linking.openURL(mapsUrl(coords));
}

export async function openDirections(coords: Coordinates): Promise<void> {
  await Linking.openURL(directionsUrl(coords));
}

export async function openPhone(phone: string): Promise<void> {
  const url = phoneUrl(phone);
  if (!url) throw new Error('invalid-phone');
  await Linking.openURL(url);
}

export async function openWeb(url: string): Promise<void> {
  const safe = webUrl(url);
  if (!safe) throw new Error('invalid-url');
  await Linking.openURL(safe);
}

export async function openSettings(): Promise<void> {
  await Linking.openSettings();
}

function isValidCoordinates(coords: Coordinates): boolean {
  return (
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lng) &&
    coords.lat >= -90 &&
    coords.lat <= 90 &&
    coords.lng >= -180 &&
    coords.lng <= 180
  );
}

function churchMapsSearchUrl(query: string): string {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query.trim());
}
export async function openChurchMapsSearch(query: string): Promise<void> {
  if (query.trim()) await Linking.openURL(churchMapsSearchUrl(query));
}
