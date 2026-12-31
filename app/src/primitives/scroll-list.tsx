import type { ReactElement, ReactNode } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { useTheme, type Theme } from '@/theme/use-theme';

import { SoftEdge } from './soft-edge';

export type ScrollListVariant = 'plain' | 'grouped' | 'timeline' | 'sticky';
export type ScrollBottomInset = 'tabBar' | 'cta' | 'none';

export type ScrollListProps<ItemT> = {
  data: readonly ItemT[];
  renderItem: (item: ItemT, index: number) => ReactElement | null;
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
    { paddingHorizontal: theme.size.sideMargin, paddingBottom: bottom, gap },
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
  const bottom = insetFor(bottomInset, theme);
  const isEmpty = Boolean(empty) && data.length === 0;

  return (
    <View style={styles.wrap}>
      <FlatList<ItemT>
        data={data}
        renderItem={({ item, index }) => renderItem(item, index)}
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
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  content: { flexGrow: 1 },
  grow: { flexGrow: 1 },
});
