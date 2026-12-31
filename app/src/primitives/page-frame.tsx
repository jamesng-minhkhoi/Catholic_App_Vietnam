import { useContext, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { useTheme, type Theme } from '@/theme/use-theme';

export type PageFrameVariant = 'page' | 'edgeToEdge';

export type PageFrameProps = {
  children?: ReactNode;
  variant?: PageFrameVariant;
};

type Insets = { top?: number; bottom?: number; left?: number; right?: number } | null | undefined;

function layoutFor(variant: PageFrameVariant, theme: Theme, insets: Insets) {
  if (variant === 'edgeToEdge') return { backgroundColor: theme.color.page };
  return {
    backgroundColor: theme.color.page,
    paddingTop: insets?.top ?? 0,
    paddingBottom: insets?.bottom ?? 0,
    paddingLeft: (insets?.left ?? 0) + theme.size.sideMargin,
    paddingRight: (insets?.right ?? 0) + theme.size.sideMargin,
  };
}

export function PageFrame({ children, variant = 'page' }: PageFrameProps) {
  const theme = useTheme();
  const insets = useContext(SafeAreaInsetsContext);
  return <View style={[styles.page, layoutFor(variant, theme, insets)]}>{children}</View>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
});
