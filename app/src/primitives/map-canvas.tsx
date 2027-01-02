import { Suspense } from 'react';
import { LazyNativeMapView } from './parts/lazy-native-map';
import { Spinner } from './spinner';
import type { MapCanvasProps } from './parts/native-map-view';

export function MapCanvas(props: MapCanvasProps) {
  return <Suspense fallback={<Spinner />}><LazyNativeMapView {...props} /></Suspense>;
}
