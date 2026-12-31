import { useState } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import type { PictureSource } from './avatar';

export type ThumbVariant = 'feast' | 'saint';

export type ThumbProps = {
  source?: PictureSource;
  label?: string;
  variant?: ThumbVariant;
};

export function Thumb({ source, label }: ThumbProps) {
  const theme = useTheme();
  const [failedSource, setFailedSource] = useState<PictureSource | null>(null);

  if (!source || failedSource === source) return null;

  const side = theme.size.thumb;
  const style = {
    width: side,
    height: side,
    borderRadius: theme.radius.thumb,
    backgroundColor: theme.color.group,
    overflow: 'hidden' as const,
  };

  return (
    <View accessible={Boolean(label)} accessibilityRole="image" accessibilityLabel={label} style={style}>
      <Image
        source={source}
        contentFit="cover"
        style={StyleSheet.absoluteFill}
        accessible={false}
        onError={() => setFailedSource(source ?? null)}
      />
    </View>
  );
}
