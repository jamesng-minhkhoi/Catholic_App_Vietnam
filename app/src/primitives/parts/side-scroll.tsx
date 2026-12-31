import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useTheme, type SpaceName, type Theme } from '@/theme/use-theme';

import { SoftEdge } from '../soft-edge';

type GapName = SpaceName | keyof Theme['gap'];

export type SideScrollProps = {
  children?: ReactNode;
  gap?: GapName;
  fade?: boolean;
};

function gapValue(theme: Theme, gap: GapName): number {
  if (gap in theme.space) return theme.space[gap as SpaceName];
  return theme.gap[gap as keyof Theme['gap']];
}

export function SideScroll({ children, gap = 'groupTight', fade }: SideScrollProps) {
  const theme = useTheme();
  const [offset, setOffset] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [layoutWidth, setLayoutWidth] = useState(0);
  const remaining = contentWidth - offset - layoutWidth;
  const showFade = Boolean(fade) && layoutWidth > 0 && remaining > 0;

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={fade ? (event) => setOffset(Math.max(0, event.nativeEvent.contentOffset.x)) : undefined}
        onContentSizeChange={(width) => setContentWidth(width)}
        onLayout={(event) => setLayoutWidth(event.nativeEvent.layout.width)}
        contentContainerStyle={{ gap: gapValue(theme, gap), alignItems: 'center' }}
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

export function useLargeText() {
  return useWindowDimensions().fontScale >= 2;
}
