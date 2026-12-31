import { StatusBar } from 'expo-status-bar';
import { useContext, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { useTheme, type Theme } from '@/theme/use-theme';

export type PageFrameVariant = 'page' | 'edgeToEdge' | 'calendar' | 'reading';

export type PageFrameProps = {
  children?: ReactNode;
  photoBar?: ReactNode;
  footer?: ReactNode;
  lightStatus?: boolean;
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

export function PageFrame({ children, photoBar, footer, lightStatus, variant = 'page' }: PageFrameProps) {
  const theme = useTheme();
  const insets = useContext(SafeAreaInsetsContext);
  return <View style={[styles.page, layoutFor(variant, theme, insets)]}>
    {lightStatus && <StatusBar style="light" />}
    {children}
    {photoBar && <View style={[styles.overlay, { top: Math.max(insets?.top ?? 0, theme.size.statusBar) }]}>{photoBar}</View>}
    {footer && <View style={{ paddingHorizontal: theme.size.sideMargin, paddingVertical: theme.space.s8,
      paddingBottom: Math.max(insets?.bottom ?? 0, theme.space.s16) }}>{footer}</View>}
  </View>;
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', left: 0, right: 0 },
  page: { flex: 1 },
});

export function usePageMode() {
  return useTheme().dark ? 'dark' : 'light';
}
