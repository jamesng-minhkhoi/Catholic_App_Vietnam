import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme, type Theme } from '@/theme/use-theme';

export type GlassSurfaceVariant = 'welcome' | 'tabBar' | 'mapCard' | 'panel' | 'shortSheet';

export type GlassFallbackProps = {
  variant: GlassSurfaceVariant;
  corner: number;
  shadow: Theme['shadow'][keyof Theme['shadow']] | null;
  reduceTransparency: boolean;
  children?: ReactNode;
};

function fallbackColor(variant: GlassSurfaceVariant, theme: Theme): string {
  return variant === 'mapCard' ? theme.color.glassMapCardFallback : theme.color.glassFallback;
}

function gradientFor(variant: GlassSurfaceVariant, dark: boolean, theme: Theme) {
  if (variant === 'welcome') return dark ? theme.gradient.havenGlassDark : theme.gradient.havenGlassLight;
  if (variant === 'tabBar') return dark ? theme.gradient.glassDarkTabBar : theme.gradient.glassLight;
  if (variant === 'mapCard') return theme.gradient.glassMapCard;
  return dark ? theme.gradient.glassDarkTabBar : theme.gradient.glassLight;
}

export function GlassFallback({ variant, corner, shadow, reduceTransparency, children }: GlassFallbackProps) {
  const theme = useTheme();
  const dark = theme.dark;
  const solid = reduceTransparency || Platform.OS !== 'ios';
  const gradient = gradientFor(variant, dark, theme);
  return (
    <View style={{ borderRadius: corner, backgroundColor: solid ? theme.color.page : undefined, boxShadow: shadow ?? undefined }}>
      <View style={[styles.clip, { borderRadius: corner }]}>
        {solid ? (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: reduceTransparency ? theme.color.page : fallbackColor(variant, theme) }]} />
        ) : (
          <>
            <BlurView intensity={theme.blur.glass} tint={dark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            <LinearGradient colors={gradient.colors} locations={gradient.locations} start={gradient.start} end={gradient.end} style={StyleSheet.absoluteFill} />
          </>
        )}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
});
