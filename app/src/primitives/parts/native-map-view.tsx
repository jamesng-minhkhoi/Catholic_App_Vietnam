import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Image, type ImageRef } from 'expo-image';
import { AppleMaps, GoogleMaps, type CameraPosition } from 'expo-maps';
import { useTheme } from '@/theme/use-theme';
import type { Coordinates } from '@/services/links';

type MapPoint = { id: string; name: string; coords: Coordinates; photo?: number; chosenPhoto?: number };
export type MapCanvasProps = {
  rows: readonly MapPoint[];
  selectedId: string | null;
  position: Coordinates | null;
  onSelect: (id: string) => void;
};

function cameraFor(rows: readonly MapPoint[]): CameraPosition {
  const count = rows.length || 1;
  return { coordinates: { latitude: rows.reduce((sum, row) => sum + row.coords.lat, 0) / count,
    longitude: rows.reduce((sum, row) => sum + row.coords.lng, 0) / count }, zoom: 13 };
}

export default function NativeMapView({ rows, selectedId, position, onSelect }: MapCanvasProps) {
  const theme = useTheme();
  const ios = useRef<AppleMaps.MapView>(null);
  const android = useRef<GoogleMaps.MapView>(null);
  const [images, setImages] = useState<Readonly<Record<string, ImageRef>>>({});
  const camera = useMemo(() => cameraFor(rows), [rows]);
  useEffect(() => {
    let active = true;
    void Promise.all(rows.map(async church => {
      const source = church.id === selectedId ? church.chosenPhoto ?? church.photo : church.photo;
      if (!source) return null;
      try { return [church.id, await Image.loadAsync(source)] as const; }
      catch { return null; }
    })).then(entries => {
      if (active) setImages(Object.fromEntries(entries.filter(entry => entry !== null)));
    });
    return () => { active = false; };
  }, [rows, selectedId]);
  useEffect(() => {
    if (!position) return;
    const next = { coordinates: { latitude: position.lat, longitude: position.lng }, zoom: 14 };
    void ios.current?.setCameraPosition(next);
    void android.current?.setCameraPosition(next);
  }, [position]);
  const pins = rows.map(row => ({ id: row.id, coordinates: { latitude: row.coords.lat, longitude: row.coords.lng },
    title: row.name, icon: images[row.id] }));
  const selected = (id?: string) => { if (id && rows.some(row => row.id === id)) onSelect(id); };
  if (Platform.OS === 'ios') return <AppleMaps.View ref={ios} style={styles.map} cameraPosition={camera}
    annotations={pins.filter(pin => pin.icon).map(pin => ({ ...pin, anchor: { x: 0.5, y: 0.5 }, backgroundColor: pin.id === selectedId ? theme.color.red : theme.color.group }))}
    markers={[...pins.filter(pin => !pin.icon), ...(position ? [{id: 'user-position', coordinates: {latitude: position.lat, longitude: position.lng}, systemImage: 'location.circle.fill', tintColor: theme.color.userLocation }] : [])]}
    uiSettings={{ myLocationButtonEnabled: false }} properties={{ isMyLocationEnabled: false }} onMarkerClick={event => selected(event.id)} onAnnotationClick={event => selected(event.id)} />;
  return <GoogleMaps.View ref={android} style={styles.map} cameraPosition={camera}
    markers={pins.map(pin => ({ ...pin, showCallout: false, zIndex: pin.id === selectedId ? 1 : 0, anchor: { x: 0.5, y: 0.5 } }))}
    circles={position ? [{ center: { latitude: position.lat, longitude: position.lng }, radius: 20, color: theme.color.userLocation }] : []}
    uiSettings={{ myLocationButtonEnabled: false }} properties={{ isMyLocationEnabled: false }} onMarkerClick={event => selected(event.id)} />;
}

const styles = StyleSheet.create({ map: { flex: 1 } });
