import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

type Measurements = { viewport: number; content: number | null; footer: number | null };

export function blankWindowRegion(viewport: number, content: number | null, footer: number | null, bottom: number, gap: number) {
  if (content === null || footer === null) return null;
  const top = content + footer + gap;
  return viewport - top - bottom >= 150 ? { top, bottom } : null;
}

// Measure the actual one short content item (or empty state), footer, and viewport.
// The decoration is never a list child and never adds height or receives taps.
export function useWindowRegion(active: boolean, hasFooter: boolean, bottom: number, gap: number) {
  const [measurements, update] = useState<Measurements>({ viewport: 0, content: null, footer: null });
  function measure(key: keyof Measurements) {
    return ({ nativeEvent: { layout: { height } } }: LayoutChangeEvent) =>
      update(old => old[key] === height ? old : { ...old, [key]: height });
  }
  const region = active ? blankWindowRegion(measurements.viewport, measurements.content,
    hasFooter ? measurements.footer : 0, bottom, gap) : null;
  return { region, viewport: active ? measure('viewport') : undefined, content: active ? measure('content') : undefined, footer: active ? measure('footer') : undefined };
}
