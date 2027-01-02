import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from 'expo-router';
import { useContext, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { ThemeScope, useTheme, type Theme } from '@/theme/use-theme';
import { useLargeText } from './parts/use-large-text';

export type PageFrameVariant = 'page' | 'edgeToEdge' | 'calendar' | 'reading' | 'nightPrayer' | 'dayPrayer';

export type PageFrameProps = {
  children?: ReactNode;
  photoBar?: ReactNode;
  protectPhotoStatus?: boolean;
  footer?: ReactNode;
  floatingTabAction?: ReactNode;
  lightStatus?: boolean;
  readerOrnament?: boolean;
  variant?: PageFrameVariant;
};

type Insets = { top?: number; bottom?: number; left?: number; right?: number } | null | undefined;

function layoutFor(variant: PageFrameVariant, theme: Theme, insets: Insets) {
  const { top = 0, bottom = 0, left = 0, right = 0 } = insets ?? {};
  const status = Math.max(top, theme.size.statusBar);
  if (variant === 'calendar') return { backgroundColor: theme.color.page, paddingTop: status + theme.space.s8 };
  if (variant === 'edgeToEdge') return { backgroundColor: theme.color.page };
  return {
    backgroundColor: theme.color.page,
    paddingTop: variant === 'reading' ? status : top,
    paddingBottom: bottom,
    paddingLeft: left + theme.size.sideMargin,
    paddingRight: right + theme.size.sideMargin,
  };
}

function usePageStatus(light?: boolean) {
  const focused = useIsFocused();
  const theme = useTheme();
  return focused ? (light || theme.dark ? 'light' : 'dark') : null;
}

function photoOverlay(photoBar: ReactNode, theme: Theme, insets: Insets) {
  return photoBar && <View style={[styles.overlay, { top: Math.max(insets?.top ?? 0, theme.size.statusBar) }]}>{photoBar}</View>;
}

function photoStatusGuard(enabled: boolean | undefined, large: boolean, theme: Theme, insets: Insets) {
  return enabled && large && <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    style={[styles.overlay, { top: 0, height: Math.max(insets?.top ?? 0, theme.size.statusBar), backgroundColor: theme.color.photoBackdrop }]} />;
}

function prayerTheme(variant: PageFrameVariant) {
  return variant === 'nightPrayer' ? 'dark' : variant === 'dayPrayer' ? 'light' : null;
}

export function PageFrame(props: PageFrameProps) {
  const { children, photoBar, footer, floatingTabAction, lightStatus, readerOrnament, variant = 'page' } = props;
  const theme = useTheme();
  const insets = useContext(SafeAreaInsetsContext);
  const statusStyle = usePageStatus(lightStatus);
  const largeText = useLargeText();
  const prayerMode = prayerTheme(variant);
  if (prayerMode) return <ThemeScope mode={prayerMode}><PageFrame {...props} variant="reading" lightStatus={lightStatus} /></ThemeScope>;
  return <View style={[styles.page, layoutFor(variant, theme, insets)]}>
    {statusStyle && <StatusBar style={statusStyle} />}
    {readerOrnament && <Image source={require('../../assets/photos/approved-c4/reader-ornament.png')}
      style={styles.readerOrnament} contentFit="fill" accessible={false} pointerEvents="none" />}
    {children}
    {photoStatusGuard(props.protectPhotoStatus, largeText, theme, insets)}
    {photoOverlay(photoBar, theme, insets)}
    {floatingTabAction && <View pointerEvents="box-none" style={[styles.overlay, { bottom: theme.edge.tabBar.height }]}>{floatingTabAction}</View>}
    {footer && <View style={{ paddingHorizontal: theme.size.sideMargin, paddingVertical: theme.space.s8,
      paddingBottom: Math.max(insets?.bottom ?? 0, theme.space.s16) }}>{footer}</View>}
  </View>;
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', left: 0, right: 0 },
  page: { flex: 1 },
  readerOrnament: { position: 'absolute', top: 0, left: 0, width: '100%', aspectRatio: 390 / 56 },
});

export function usePageMode() {
  return useTheme().dark ? 'dark' : 'light';
}
