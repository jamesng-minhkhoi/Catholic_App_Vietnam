import { useState, type ReactNode } from 'react';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type ImageStyle } from 'react-native';

import { useTheme, type GradientName } from '@/theme/use-theme';

import type { PictureSource } from './picture';

export type PhotoFillProps = {
  focal?: keyof typeof crops;
  source?: PictureSource;
  contain?: boolean;
  gradient?: GradientName;
};

const drawnWidth = 390;

// The photo rectangle of a drawing, relative to its visible frame.
function crop(frameHeight: number, left: number, top: number, width: number, height: number): ImageStyle {
  return {
    position: 'absolute',
    left: `${left / drawnWidth * 100}%`,
    top: `${top / frameHeight * 100}%`,
    width: `${width / drawnWidth * 100}%`,
    height: `${height / frameHeight * 100}%`,
  };
}

const crops = {
  churchField: crop(492, -110, -186, 540, 720),
  welcomeField: crop(318, -130, -200, 540, 720),
  motherAndChild: crop(328, -58, 0, 700, 340),
};

export function PhotoFill({ source, focal, gradient, contain }: PhotoFillProps) {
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
      style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: contain ? theme.color.page : theme.color.photoBackdrop }]}
    >
      {showImage ? (
        <Image
          source={source}
          contentFit={contain ? 'contain' : 'cover'}
          style={focal ? crops[focal] : StyleSheet.absoluteFill}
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
