import type { Coordinates } from './links';

export type LocationPermission = 'undetermined' | 'granted' | 'denied' | 'unavailable';

export type LocationResult =
  | { readonly status: 'ok'; readonly coords: Coordinates }
  | { readonly status: 'denied' }
  | { readonly status: 'unavailable' }
  | { readonly status: 'error'; readonly message: string };

export interface LocationService {
  getPermission(): Promise<LocationPermission>;
  requestPermission(): Promise<LocationPermission>;
  getCurrentPosition(): Promise<LocationResult>;
}

/** Import only after an explicit user action; no watches, background access or saved location. */
export async function requestChurchLocation(): Promise<LocationResult> {
  try {
    const location = await import('expo-location');
    const permission = await location.requestForegroundPermissionsAsync();
    if (!permission.granted) return { status: 'denied' };
    if (!await location.hasServicesEnabledAsync()) return { status: 'unavailable' };
    const result = await location.getCurrentPositionAsync({ accuracy: location.Accuracy.Balanced });
    return { status: 'ok', coords: { lat: result.coords.latitude, lng: result.coords.longitude } };
  } catch {
    return { status: 'error', message: 'location-unavailable' };
  }
}
