import { useState, type ReactNode } from 'react';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type ImageStyle } from 'react-native';

import { useTheme, type GradientName } from '@/theme/use-theme';

import type { PictureSource } from './picture';

export type PhotoFillProps = {
  focal?: 'churchField';
  source?: PictureSource;
  gradient?: GradientName;
};

// E2 image bounds relative to its 390 × 492 clipping frame.
const churchField: ImageStyle = {
  position: 'absolute',
  left: `${-110 / 390 * 100}%`,
  top: `${-186 / 492 * 100}%`,
  width: `${540 / 390 * 100}%`,
  height: `${720 / 492 * 100}%`,
};

export function PhotoFill({ source, focal, gradient }: PhotoFillProps) {
  const theme = useTheme();
  const [failedSource, setFailedSource] = useState<PictureSource | null>(null);
  const showImage = source != null && source !== '' && failedSource !== source;
  const fillGradient = gradient ? theme.gradient[gradient] : null;

  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: theme.color.photoBackdrop }]}
    >
      {showImage ? (
        <Image
          source={source}
          contentFit="cover"
          style={focal === 'churchField' ? churchField : StyleSheet.absoluteFill}
          accessible={false}
          onError={() => setFailedSource(source ?? null)}
        />
      ) : null}
      {fillGradient ? (
        <LinearGradient
          colors={fillGradient.colors}
          locations={fillGradient.locations}
          start={fillGradient.start}
          end={fillGradient.end}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
    </View>
  );
}

export function heroOverlap(theme: ReturnType<typeof useTheme>) {
  return theme.size.sheetOverlapMin + theme.space.s8;
}

export function PhotoOverlap({ children, hero }: { children: ReactNode; hero?: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ marginTop: hero ? -heroOverlap(theme) : -theme.size.sheetOverlapMin, flexGrow: 1, backgroundColor: theme.color.page,
      borderTopLeftRadius: theme.radius.sheet, borderTopRightRadius: theme.radius.sheet,
      paddingTop: theme.padding.sheetTop, paddingHorizontal: theme.size.sideMargin }}>
      {children}
    </View>
  );
}
