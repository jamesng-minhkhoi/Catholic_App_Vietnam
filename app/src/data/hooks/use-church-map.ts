import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Platform, useWindowDimensions } from 'react-native';
import Constants from 'expo-constants';
import { requireOptionalNativeModule } from 'expo';
import { useChurches } from './use-churches';
import { useSaved } from './use-saved';
import { churchMapPin } from './pictures';
import { formatDistanceKm } from '../../logic/distance';
import { distanceBetween, verifiedMapChurches } from '../../logic/church-search';
import { openDirections, openChurchMapsSearch, type Coordinates } from '../../services/links';
import { requestChurchLocation } from '../../services/location';
import type { Church } from '../contracts/churches';
import { useNetwork } from '../provider';
import type { NetworkStatus } from '../../services/network';

/** Old iOS and Expo Go cannot handle photo-pin selection; the same real list remains available. */
function platformSupportsMap(): boolean {
  if (Platform.OS === 'ios' && Number.parseInt(String(Platform.Version), 10) < 18) return false;
  if (Platform.OS === 'android' && Constants.expoConfig?.extra?.androidMapsConfigured !== true) return false;
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return false;
  try { return Boolean(requireOptionalNativeModule('ExpoMaps')); }
  catch { return false; }
}

export function useChurchMapAvailability() {
  const network = useNetwork();
  const { fontScale } = useWindowDimensions();
  const [status, setStatus] = useState<NetworkStatus>('unknown');
  const [screenReader, setReader] = useState(true);
  useEffect(() => {
    let active = true;
    void network.getStatus().then(value => { if (active) setStatus(value); }).catch(() => {});
    const unsubscribe = network.subscribe(setStatus);
    void AccessibilityInfo.isScreenReaderEnabled().then(value => { if (active) setReader(value); }).catch(() => {});
    const listener = AccessibilityInfo.addEventListener('screenReaderChanged', setReader);
    return () => { active = false; unsubscribe(); listener.remove(); };
  }, [network]);
  return { available: platformSupportsMap() && status !== 'offline' && !screenReader && fontScale < 1.5, offline: status === 'offline' };
}

export function useChurchDirections(church?: Church | null) {
  const [failed, setFailed] = useState(false);
  const usable = church && verifiedMapChurches([church]).length > 0;
  async function open() {
    if (!usable || !church) return;
    setFailed(false);
    try { await openDirections(church.coords); }
    catch { setFailed(true); }
  }
  return { usable, failed, open, clear: () => setFailed(false) };
}

export function useChurchFinderMap() {
  const { data } = useChurches();
  const saved = useSaved();
  const rows = useMemo(() => verifiedMapChurches(data ?? []), [data]);
  const pins = useMemo(() => rows.map(row => ({ id: row.id, name: row.nameVi, coords: row.coords, ...churchMapPin(row.photoAsset) })), [rows]);
  const [chosen, setChosen] = useState<string>();
  const [position, setPosition] = useState<Coordinates | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(false);
  const home = saved.data?.homeChurchId;
  const closest = position ? [...rows].sort((a, b) => distanceBetween(position, a.coords) - distanceBetween(position, b.coords))[0] : undefined;
  const church = rows.find(row => row.id === chosen) ?? closest ?? rows.find(row => row.id === home) ?? rows[0];
  const directions = useChurchDirections(church);
  async function locate() {
    if (locating) return;
    setLocating(true); setLocationError(false);
    const result = await requestChurchLocation();
    if (result.status === 'ok') { setPosition(result.coords); setChosen(undefined); }
    else setLocationError(true);
    setLocating(false);
  }
  function select(id: string) { setChosen(id); directions.clear(); }
  return { pins, church, position, locating, locationError, locate, select, directions,
    distance: church && position ? formatDistanceKm(distanceBetween(position, church.coords)) : null };
}

export function useExternalChurchSearch(query: string) {
  const [failed, setFailed] = useState(false);
  async function open() {
    if (!query.trim()) return;
    setFailed(false);
    try { await openChurchMapsSearch(query); } catch { setFailed(true); }
  }
  return { failed, open };
}
