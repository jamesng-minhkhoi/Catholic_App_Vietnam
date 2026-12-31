import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useTheme, type SpaceName, type Theme } from '@/theme/use-theme';

import { SoftEdge } from '../soft-edge';

type GapName = SpaceName | keyof Theme['gap'];

export type SideScrollProps = {
  children?: ReactNode;
  gap?: GapName;
  inset?: boolean;
  fade?: boolean;
};

function gapValue(theme: Theme, gap: GapName): number {
  if (gap in theme.space) return theme.space[gap as SpaceName];
  return theme.gap[gap as keyof Theme['gap']];
}

export function SideScroll({ inset, children, gap = 'groupTight', fade }: SideScrollProps) {
  const theme = useTheme();
  const [offset, setOffset] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [layoutWidth, setLayoutWidth] = useState(0);
  const gutter = inset ? theme.size.sideMargin + theme.space.s2 : 0;
  const padding = inset ? {
    paddingHorizontal: gutter,
    paddingTop: theme.space.s16,
    paddingBottom: theme.space.s16 + theme.space.s12,
  } : undefined;
  const remaining = contentWidth - offset - layoutWidth;
  const showFade = Boolean(fade) && layoutWidth > 0 && remaining > 0;

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        style={inset ? { marginHorizontal: theme.space.s2 - gutter } : undefined}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={fade ? (event) => setOffset(Math.max(0, event.nativeEvent.contentOffset.x)) : undefined}
        onContentSizeChange={(width) => setContentWidth(width)}
        onLayout={(event) => setLayoutWidth(event.nativeEvent.layout.width)}
        contentContainerStyle={{ ...padding, gap: gapValue(theme, gap), alignItems: 'center' }}
      >
        {children}
      </ScrollView>
      {showFade ? <SoftEdge variant="rowFade" placement="right" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
});

