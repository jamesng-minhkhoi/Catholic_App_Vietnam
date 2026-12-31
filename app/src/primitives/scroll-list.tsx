import { StainedGlass, type WindowPhoto } from './parts/stained-glass';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useState, type ReactElement, type ReactNode } from 'react';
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
  fixedBar?: ReactElement;
  header?: ReactNode;
  windowPhoto?: WindowPhoto;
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
    { paddingHorizontal: variant === 'photo' ? 0 : theme.size.sideMargin, paddingBottom: bottom, gap },
    isEmpty ? styles.grow : null,
  ];
}

function useListFooter(footer: ReactNode, photo: WindowPhoto | undefined, theme: Theme, inset: ScrollBottomInset) {
  const [pulled, setPulled] = useState(false);
  if (!photo || !theme.dark) return { ListFooterComponent: wrapNode(footer) };
  return {
    ...(inset === 'cta' && {
      scrollEventThrottle: 16,
      onScroll: (event: import('react-native').NativeSyntheticEvent<import('react-native').NativeScrollEvent>) =>
        setPulled(event.nativeEvent.contentOffset.y < 0),
    }),
    ListFooterComponentStyle: styles.grow,
    ListFooterComponent: <>{wrapNode(footer)}{!pulled && <StainedGlass photo={photo} />}</>,
  };
}

function topEdge(variant: ScrollListVariant): ReactElement | undefined {
  return variant === 'sticky' ? <SoftEdge variant="statusBar" placement="top" /> : undefined;
}

function scrollEvents(variant: ScrollListVariant, bar: ReactElement | undefined, offset: SharedValue<number>) {
  if (variant !== 'photo' && !bar) return {};
  return {
    scrollEventThrottle: 16,
    onScroll: (event: import('react-native').NativeSyntheticEvent<import('react-native').NativeScrollEvent>) =>
      offset.set(event.nativeEvent.contentOffset.y),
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
  fixedBar, header,
  footer, windowPhoto,
  bottomInset = 'tabBar',
  stickyHeaderIndices,
}: ScrollListProps<ItemT>) {
  const theme = useTheme();
  const scrollOffset = useSharedValue(0);
  const footerProps = useListFooter(footer, windowPhoto, theme, bottomInset);
  const bottom = insetFor(bottomInset, theme);
  const isEmpty = Boolean(empty) && data.length === 0;

  const barHeight = theme.size.roundButton + theme.space.s4 * 2;
  const fade = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, scrollOffset.get() / barHeight)) }));
  const events = scrollEvents(variant, fixedBar, scrollOffset);
  const margin = theme.size.sideMargin;
  const bleed = variant === 'reading' || Boolean(fixedBar);
  const list = (
    <View style={[styles.wrap, bleed && { marginHorizontal: -margin }]}>
      <FlatList<ItemT>
        data={data}
        {...events}
        renderItem={({ item, index }) => renderItem(item, index, scrollOffset)}
        keyExtractor={keyExtractor}
        refreshing={refreshing}
        onRefresh={onRefresh}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={wrapNode(header)}
        {...footerProps}
        ListEmptyComponent={emptyNode(empty, theme)}
        stickyHeaderIndices={stickyHeaderIndices}
        contentContainerStyle={[contentStyle(variant, isEmpty, bottom, theme),
          fixedBar && { paddingTop: barHeight, paddingHorizontal: margin }]}
      />
      {topEdge(variant)}
      {fixedBar && <>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, fade]}>
          <SoftEdge variant="statusBar" placement="top" />
        </Animated.View>
        <View pointerEvents="box-none" style={[styles.bar, { paddingHorizontal: margin }]}>{fixedBar}</View>
      </>}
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
