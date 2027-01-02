import { View, StyleSheet } from 'react-native';
import { Photo } from '../photo';
import type { PictureSource } from './picture';

// Owner-approved N1 landscape preview (318:116).
const styles = StyleSheet.create({ frame: { width: '100%', aspectRatio: 318 / 116 } });
export function FeastLandscape({ source, label }: { source: PictureSource; label: string }) {
  return <View style={styles.frame}><Photo source={source} label={label} shape="thumb" /></View>;
}
