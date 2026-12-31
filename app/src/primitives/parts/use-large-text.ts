import { useWindowDimensions } from 'react-native';

const LARGE_TEXT_SCALE = 1.5;

export function useLargeText() {
  return useWindowDimensions().fontScale >= LARGE_TEXT_SCALE;
}
