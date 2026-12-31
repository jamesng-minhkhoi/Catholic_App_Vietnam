import { useState } from 'react';
import { Image, type ImageSource } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { ColorName } from '@/theme/use-theme';

import { Icon, type IconName, type IconSizeName } from '../icon';

export type PictureSource = ImageSource | string | number;

export type PictureInput = {
  source?: PictureSource;
  label?: string;
  accessible: boolean;
  frame: StyleProp<ViewStyle>;
  fallbackIcon: IconName;
  fallbackSize: IconSizeName;
  fallbackTone: ColorName;
  fadeInMs?: number;
};

export function Picture({
  source,
  label,
  accessible,
  frame,
  fallbackIcon,
  fallbackSize,
  fallbackTone,
  fadeInMs,
}: PictureInput) {
  const [failedSource, setFailedSource] = useState<PictureSource | null>(null);
  const showImage = Boolean(source) && failedSource !== source;

  return (
    <View accessible={accessible} accessibilityRole="image" accessibilityLabel={label} style={frame}>
      {showImage ? (
        <Image
          source={source}
          contentFit="cover"
          transition={fadeInMs}
          style={StyleSheet.absoluteFill}
          accessible={false}
          onError={() => setFailedSource(source ?? null)}
        />
      ) : (
        <Icon name={fallbackIcon} size={fallbackSize} tone={fallbackTone} />
      )}
    </View>
  );
}
