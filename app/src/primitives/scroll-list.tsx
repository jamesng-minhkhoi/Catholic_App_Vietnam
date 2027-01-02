import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { ReactElement, ReactNode } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { ThemeScope, useTheme, type Theme } from '@/theme/use-theme';

import { PageFrame } from './page-frame';
import { SoftEdge } from './soft-edge';
import { useFloatingFooter } from './parts/floating-footer';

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
  fixedBar?: ReactElement;
  floatingFooter?: ReactElement;
  showFloatingFooter?: boolean;
  header?: ReactNode;
  footer?: ReactNode;
  bottomInset?: ScrollBottomInset;
  stickyHeaderIndices?: number[];
  onScrollOffsetChange?: (offset: number) => void;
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
    { paddingHorizontal: variant === 'photo' ? 0 : theme.size.sideMargin, paddingBottom: bottom, gap },
    isEmpty ? styles.grow : null,
  ];
}

function topEdge(variant: ScrollListVariant): ReactElement | undefined {
  return variant === 'sticky' ? <SoftEdge variant="statusBar" placement="top" /> : undefined;
}

function readerBottomEdge(inset: ScrollBottomInset, overlay: ReactElement | false | undefined, theme: Theme) {
  return inset === 'textFade' && !overlay && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { marginHorizontal: theme.size.sideMargin }]}>
    <SoftEdge variant="textFade" placement="bottom" />
  </View>;
}

function fixedBarOverlay(bar: ReactElement | undefined, fade: ReturnType<typeof useAnimatedStyle<{ opacity: number }>>, margin: number) {
  return bar && <>
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, fade]}>
      <SoftEdge variant="statusBar" placement="top" />
    </Animated.View>
    <View pointerEvents="box-none" style={[styles.bar, { paddingHorizontal: margin }]}>{bar}</View>
  </>;
}

function scrollEvents(variant: ScrollListVariant, bar: ReactElement | undefined, offset: SharedValue<number>, changed?: (offset: number) => void) {
  if (variant !== 'photo' && !bar && !changed) return {};
  return {
    scrollEventThrottle: 16,
    onScroll: (event: import('react-native').NativeSyntheticEvent<import('react-native').NativeScrollEvent>) =>
      { offset.set(event.nativeEvent.contentOffset.y); changed?.(event.nativeEvent.contentOffset.y); },
  };
}

export function ScrollList<ItemT>({
  data,
  renderItem,
  keyExtractor,
  variant = 'plain',
  refreshing = false,
  onRefresh,
  empty,
  fixedBar, floatingFooter, showFloatingFooter = true, header,
  footer,
  bottomInset = 'tabBar',
  stickyHeaderIndices, onScrollOffsetChange,
}: ScrollListProps<ItemT>) {
  const theme = useTheme();
  const scrollOffset = useSharedValue(0);
  const floating = useFloatingFooter(floatingFooter, theme, showFloatingFooter);
  const bottom = Math.max(insetFor(bottomInset, theme), floating.clearance);
  const isEmpty = Boolean(empty) && data.length === 0;

  const barHeight = theme.size.roundButton + theme.space.s4 * 2;
  const fade = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, scrollOffset.get() / barHeight)) }));
  const events = scrollEvents(variant, fixedBar, scrollOffset, onScrollOffsetChange);
  const margin = theme.size.sideMargin;
  const bleed = variant === 'reading' || Boolean(fixedBar);
  const list = (
    <View onLayout={floating.onLayout} style={[styles.wrap, bleed && { marginHorizontal: -margin }]}>
      <FlatList<ItemT>
        data={data}
        {...events}
        renderItem={({ item, index }) => renderItem(item, index, scrollOffset)}
        keyExtractor={keyExtractor}
        refreshing={refreshing}
        onRefresh={onRefresh}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={wrapNode(header)}
        ListFooterComponent={wrapNode(footer)}
        ListEmptyComponent={emptyNode(empty, theme)}
        stickyHeaderIndices={stickyHeaderIndices}
        contentContainerStyle={[contentStyle(variant, isEmpty, bottom, theme),
          fixedBar && { paddingTop: barHeight, paddingHorizontal: margin }]}
      />
      {readerBottomEdge(bottomInset, floating.overlay, theme)}
      {floating.overlay}
      {topEdge(variant)}
      {fixedBarOverlay(fixedBar, fade, margin)}
    </View>
  );
  if (variant !== 'timeline') return list;
  return <ThemeScope mode="dark"><PageFrame variant="edgeToEdge">{list}</PageFrame></ThemeScope>;
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', top: 0, left: 0, right: 0 },
  wrap: { flex: 1 },
  content: { flexGrow: 1 },
  grow: { flexGrow: 1 },
});

export { ScrollRail } from "./parts/scroll-rail";
export { SwipePage } from "./parts/swipe-page";
