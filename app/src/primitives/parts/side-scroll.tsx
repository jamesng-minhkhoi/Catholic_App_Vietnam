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
  shadowGutter?: boolean;
};

function gapValue(theme: Theme, gap: GapName): number {
  if (gap in theme.space) return theme.space[gap as SpaceName];
  return theme.gap[gap as keyof Theme['gap']];
}

function shadowInsets(theme: Theme) {
  const { s12, s16, s20 } = theme.space;
  return {
    viewport: { marginHorizontal: -s16, marginTop: -s12, marginBottom: -s20 },
    padding: { paddingHorizontal: s16, paddingTop: s12, paddingBottom: s20 },
  };
}

function scrollLayout(theme: Theme, inset?: boolean, shadowGutter?: boolean) {
  if (!inset) return shadowGutter ? shadowInsets(theme) : { viewport: undefined, padding: undefined };
  const gutter = theme.size.sideMargin + theme.space.s2;
  return {
    viewport: { marginHorizontal: theme.space.s2 - gutter },
    padding: {
      paddingHorizontal: gutter,
      paddingTop: theme.space.s16,
      paddingBottom: theme.space.s16 + theme.space.s12,
    },
  };
}

export function SideScroll({ inset, children, gap = 'groupTight', fade, shadowGutter }: SideScrollProps) {
  const theme = useTheme();
  const [offset, setOffset] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [layoutWidth, setLayoutWidth] = useState(0);
  const { viewport, padding } = scrollLayout(theme, inset, shadowGutter);
  const remaining = contentWidth - offset - layoutWidth;
  const showFade = Boolean(fade) && layoutWidth > 0 && remaining > 0;

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        style={viewport}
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
    overflow: 'visible',
  },
});

