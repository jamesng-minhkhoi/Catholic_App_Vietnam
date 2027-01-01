import { useContext } from 'react';
import { useWindowDimensions } from 'react-native';
import { TextScaleContext } from './text-scale-context';

const LARGE_TEXT_SCALE = 1.5;

export function useLargeText() {
  const limit = useContext(TextScaleContext).maxFontSizeMultiplier;
  const { fontScale } = useWindowDimensions();
  return Math.min(fontScale, limit ?? Infinity) >= LARGE_TEXT_SCALE;
}
