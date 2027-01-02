import { useState, type ReactElement } from 'react';
import { ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import type { Theme } from '@/theme/use-theme';

// The parent already consumes the safe-area inset. Measure the actual overlay so all body
// content can scroll past it, and keep a readable slice available at accessibility sizes.
export function useFloatingFooter(footerContent: ReactElement | undefined, theme: Theme, visible: boolean) {
  const footer = visible ? footerContent : undefined;
  const [viewport, setViewport] = useState(0);
  const [height, setHeight] = useState(0);
  const gap = theme.space.s8;
  const maxHeight = viewport ? Math.max(theme.size.roundButton, viewport - theme.size.roundButton - gap * 2) : undefined;
  const onLayout = (event: LayoutChangeEvent) => setViewport(event.nativeEvent.layout.height);
  const overlay = footer && <View pointerEvents="box-none" onLayout={event => setHeight(event.nativeEvent.layout.height)}
    style={[styles.overlay, { bottom: gap, paddingHorizontal: theme.size.sideMargin }]}>
    <ScrollView style={[styles.scroll, { maxHeight }]} nestedScrollEnabled showsVerticalScrollIndicator={false}>
      {footer}
    </ScrollView>
  </View>;
  return { onLayout, overlay, clearance: footer ? height + gap * 2 : 0 };
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', left: 0, right: 0 },
  scroll: { flexGrow: 0 },
});
