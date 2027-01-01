import type { ReactNode } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';

import { useTheme, type RadiusName, type Theme } from '@/theme/use-theme';

import { GlassFallback, type GlassSurfaceVariant } from './parts/glass-fallback';
import { useReducedTransparency } from './parts/use-reduced-transparency';

export type { GlassSurfaceVariant } from './parts/glass-fallback';

export type GlassSurfaceProps = {
  children?: ReactNode;
  variant?: GlassSurfaceVariant;
  radius?: RadiusName;
  readableTint?: boolean;
};

function radiusFor(variant: GlassSurfaceVariant, theme: Theme): number {
  if (variant === 'tabBar') return theme.radius.pill;
  if (variant === 'shortSheet' || variant === 'panel') return theme.radius.floatingSheet;
  return theme.radius.group;
}

function shadowFor(variant: GlassSurfaceVariant, dark: boolean, theme: Theme) {
  if (variant === 'welcome') return dark ? theme.shadow.havenGlassDark : theme.shadow.havenGlassLight;
  if (dark) return variant === 'tabBar' ? theme.shadow.glassDarkTabBar : theme.shadow.glassDarkPanel;
  return theme.shadow.glassLight;
}

function realGlassAvailable(): boolean {
  return Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
}

export function GlassSurface({ children, variant = 'panel', radius, readableTint }: GlassSurfaceProps) {
  const theme = useTheme();
  const dark = theme.dark;
  const reduceTransparency = useReducedTransparency();
  const corner = radius ? theme.radius[radius] : radiusFor(variant, theme);
  const shadow = shadowFor(variant, dark, theme);
  const glass = realGlassAvailable() && !reduceTransparency && !readableTint;

  if (!glass) {
    return (
      <GlassFallback variant={variant} corner={corner} shadow={shadow} reduceTransparency={reduceTransparency}>
        {children}
      </GlassFallback>
    );
  }

  return (
    <GlassView
      glassEffectStyle="regular"
      colorScheme={dark ? 'dark' : 'light'}
      isInteractive={variant === 'tabBar'}
      style={[{ borderRadius: corner, boxShadow: shadow }, styles.clip]}
    >
      {children}
    </GlassView>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
});
