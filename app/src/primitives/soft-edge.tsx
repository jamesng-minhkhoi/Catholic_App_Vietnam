import { Platform, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme, type GradientName, type GradientValue, type Theme } from '@/theme/use-theme';

import { useReducedTransparency } from './parts/use-reduced-transparency';

export type SoftEdgeVariant =
  | 'tabBar'
  | 'statusBar'
  | 'photoWords'
  | 'feastCard'
  | 'rowFade'
  | 'textFade'
  | 'readerNav';

export type SoftEdgePlacement = 'top' | 'bottom' | 'left' | 'right';

export type SoftEdgeProps = {
  variant?: SoftEdgeVariant;
  placement?: SoftEdgePlacement;
};

function gradientNameFor(variant: SoftEdgeVariant, dark: boolean): GradientName {
  if (variant === 'tabBar') return dark ? 'edgeTabBarDark' : 'edgeTabBarLight';
  if (variant === 'statusBar') return dark ? 'edgeStatusBarDark' : 'edgeStatusBarLight';
  if (variant === 'photoWords') return 'photoHeroWordsFade';
  if (variant === 'readerNav') return dark ? 'edgeReaderNavFadeDark' : 'edgeReaderNavFadeLight';
  return dark ? 'edgeReaderNavFadeDark' : 'edgeTextFadeLight';
}

function defaultPlacement(variant: SoftEdgeVariant): SoftEdgePlacement {
  if (variant === 'statusBar') return 'top';
  if (variant === 'rowFade') return 'right';
  return 'bottom';
}

function heightFor(variant: SoftEdgeVariant, theme: Theme): number {
  if (variant === 'tabBar') return theme.edge.tabBar.height;
  if (variant === 'statusBar') return theme.edge.statusBar.height;
  if (variant === 'photoWords') return theme.edge.photoWordsHeight;
  if (variant === 'feastCard') return theme.edge.feastCardFade;
  if (variant === 'readerNav') return theme.edge.readerNavFade;
  if (variant === 'rowFade') return theme.edge.rowFade;
  return theme.edge.textFade;
}

function blurFor(variant: SoftEdgeVariant, theme: Theme): number {
  if (variant === 'tabBar') return theme.edge.tabBar.blurMax;
  if (variant === 'statusBar') return theme.edge.statusBar.blurMax;
  if (variant === 'photoWords') return theme.edge.photoWords.blurMax;
  return 0;
}

function edgeFrame(variant: SoftEdgeVariant, placement: SoftEdgePlacement, size: number) {
  if (variant === 'rowFade' || placement === 'left' || placement === 'right') {
    if (placement === 'left') return { top: 0, bottom: 0, left: 0, width: size };
    return { top: 0, bottom: 0, right: 0, width: size };
  }
  if (placement === 'top') return { left: 0, right: 0, top: 0, height: size };
  return { left: 0, right: 0, bottom: 0, height: size };
}

function blurLayers(variant: SoftEdgeVariant, placement: SoftEdgePlacement, theme: Theme, size: number, blur: number) {
  const stops = theme.edge.progressiveBlurMaskStops;
  return theme.edge.progressiveBlurDivisors.map((divisor, index) => {
    const end = stops[index]?.[1] ?? 1;
    const share = Math.max(0, 1 - end);
    return { intensity: blur / divisor, frame: edgeFrame(variant, placement, size * share) };
  });
}

function orientGradient(gradient: GradientValue, placement: SoftEdgePlacement): GradientValue {
  if (placement === 'right') {
    return { ...gradient, start: { x: 0, y: 0.5 }, end: { x: 1, y: 0.5 } };
  }
  if (placement === 'left') {
    return { ...gradient, start: { x: 1, y: 0.5 }, end: { x: 0, y: 0.5 } };
  }
  return gradient;
}

export function SoftEdge({ variant = 'tabBar', placement }: SoftEdgeProps) {
  const theme = useTheme();
  const dark = theme.dark;
  const reduceTransparency = useReducedTransparency();
  const resolvedPlacement = placement ?? defaultPlacement(variant);
  const size = heightFor(variant, theme);
  if (variant === 'feastCard') {
    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <LinearGradient {...theme.gradient.feastCardFade} style={[styles.edge, { top: -size, height: size, left: 0, right: 0 }]} />
        <LinearGradient {...theme.gradient.feastCardScrim} style={StyleSheet.absoluteFill} />
      </View>
    );
  }
  const blur = blurFor(variant, theme);
  const frame = edgeFrame(variant, resolvedPlacement, size);
  const gradient = orientGradient(theme.gradient[gradientNameFor(variant, dark)], resolvedPlacement);
  const layers = blur > 0 && Platform.OS === 'ios' && !reduceTransparency
    ? blurLayers(variant, resolvedPlacement, theme, size, blur)
    : [];

  return (
    <View pointerEvents="none" style={[styles.edge, frame]}>
      {layers.map((layer) => (
        <BlurView
          key={layer.intensity}
          intensity={layer.intensity}
          tint={dark ? 'dark' : 'light'}
          style={[styles.blur, layer.frame]}
        />
      ))}
      <LinearGradient
        colors={gradient.colors}
        locations={gradient.locations}
        start={gradient.start}
        end={gradient.end}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  edge: { position: 'absolute' },
  blur: { position: 'absolute' },
});
