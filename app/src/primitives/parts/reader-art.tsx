import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';
import { AppText } from '../app-text';
import { Stack } from '../stack';

export type ReaderIllustration = { afterVerse: number; source: number; label: string; caption: string; aspect: number };

// Real public-domain engravings, not text or substitute religious content.
export function ReaderArt({ source, label, caption, aspect }: ReaderIllustration) {
  return <Stack gap="s8">
    <Image source={source} style={[styles.image, { aspectRatio: aspect }]} contentFit="contain"
      accessible accessibilityRole="image" accessibilityLabel={label} />
    <AppText type="small" tone="textQuiet">{caption}</AppText>
  </Stack>;
}
const styles = StyleSheet.create({ image: { width: '100%' } });
