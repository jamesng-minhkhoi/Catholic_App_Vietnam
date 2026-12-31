import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { ReactElement, ReactNode } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { ThemeScope, useTheme, type Theme } from '@/theme/use-theme';

import { PageFrame } from './page-frame';
import { SoftEdge } from './soft-edge';

export type ScrollListVariant = 'plain' | 'grouped' | 'timeline' | 'sticky' | 'photo' | 'reading';
export type ScrollBottomInset = 'tabBar' | 'cta' | 'none' | 'textFade';

export type ScrollListProps<ItemT> = {
  data: readonly ItemT[];
  renderItem: (item: ItemT, index: number, scrollOffset: SharedValue<number>) => ReactElement | null;
  keyExtractor?: (item: ItemT, index: number) => string;
  variant?: ScrollListVariant;
  refreshing?: boolean;
  onRefresh?: () => void;
  empty?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  bottomInset?: ScrollBottomInset;
  stickyHeaderIndices?: number[];
};

function insetFor(bottomInset: ScrollBottomInset, theme: Theme): number {
  if (bottomInset === 'textFade') return theme.edge.textFade;
  if (bottomInset === 'none') return 0;
  if (bottomInset === 'cta') return theme.edge.tabBar.height + theme.size.button + theme.space.s16;
  return theme.edge.tabBar.height;
}

function wrapNode(node: ReactNode): ReactElement | undefined {
  return node ? <View>{node}</View> : undefined;
}

function emptyNode(empty: ReactNode, theme: Theme): ReactElement | undefined {
  return empty ? <View style={{ paddingTop: theme.space.s32 }}>{empty}</View> : undefined;
}

function contentStyle(variant: ScrollListVariant, isEmpty: boolean, bottom: number, theme: Theme) {
  const gap = variant === 'grouped' ? theme.gap.item : undefined;
  return [
    styles.content,
    variant === 'timeline' && { paddingTop: theme.space.s2 },
    { paddingHorizontal: variant === 'photo' || variant === 'reading' ? 0 : theme.size.sideMargin, paddingBottom: bottom, gap },
    isEmpty ? styles.grow : null,
  ];
}

function topEdge(variant: ScrollListVariant): ReactElement | undefined {
  return variant === 'sticky' ? <SoftEdge variant="statusBar" placement="top" /> : undefined;
}

export function ScrollList<ItemT>({
  data,
  renderItem,
  keyExtractor,
  variant = 'plain',
  refreshing = false,
  onRefresh,
  empty,
  header,
  footer,
  bottomInset = 'tabBar',
  stickyHeaderIndices,
}: ScrollListProps<ItemT>) {
  const theme = useTheme();
  const scrollOffset = useSharedValue(0);
  const bottom = insetFor(bottomInset, theme);
  const isEmpty = Boolean(empty) && data.length === 0;

  const list = (
    <View style={styles.wrap}>
      <FlatList<ItemT>
        data={data}
        scrollEventThrottle={variant === 'photo' ? 16 : undefined}
        onScroll={variant === 'photo' ? event => scrollOffset.set(event.nativeEvent.contentOffset.y) : undefined}
        renderItem={({ item, index }) => renderItem(item, index, scrollOffset)}
        keyExtractor={keyExtractor}
        refreshing={refreshing}
        onRefresh={onRefresh}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={wrapNode(header)}
        ListFooterComponent={wrapNode(footer)}
        ListEmptyComponent={emptyNode(empty, theme)}
        stickyHeaderIndices={stickyHeaderIndices}
        contentContainerStyle={contentStyle(variant, isEmpty, bottom, theme)}
      />
      {topEdge(variant)}
    </View>
  );
  if (variant !== 'timeline') return list;
  return <ThemeScope mode="dark"><PageFrame variant="edgeToEdge">{list}</PageFrame></ThemeScope>;
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  content: { flexGrow: 1 },
  grow: { flexGrow: 1 },
});
