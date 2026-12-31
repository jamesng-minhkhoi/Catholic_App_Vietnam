import { useState, type ReactNode } from 'react';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { useTheme, type GradientName } from '@/theme/use-theme';

import type { PictureSource } from './picture';

export type PhotoFillProps = {
  source?: PictureSource;
  gradient?: GradientName;
};

export function PhotoFill({ source, gradient }: PhotoFillProps) {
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
      style={[StyleSheet.absoluteFill, { backgroundColor: theme.color.photoBackdrop }]}
    >
      {showImage ? (
        <Image
          source={source}
          contentFit="cover"
          style={StyleSheet.absoluteFill}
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

export function PhotoBackdrop({ source, label, children }: PhotoFillProps & { label: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ minHeight: theme.edge.photoWordsHeight, justifyContent: 'flex-end', paddingBottom: theme.size.sheetOverlapMin }}>
      <View pointerEvents="none" accessible accessibilityRole="image" accessibilityLabel={label} style={StyleSheet.absoluteFill}>
        <PhotoFill source={source} gradient="photoHeroScrim" />
      </View>
      {children}
    </View>
  );
}

export function PhotoOverlap({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ marginTop: -theme.size.sheetOverlapMin, flexGrow: 1, backgroundColor: theme.color.page,
      borderTopLeftRadius: theme.radius.sheet, borderTopRightRadius: theme.radius.sheet,
      paddingTop: theme.padding.sheetTop, paddingHorizontal: theme.size.sideMargin }}>
      {children}
    </View>
  );
}
