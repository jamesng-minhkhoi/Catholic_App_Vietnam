import { useContext, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { useTheme, type RadiusName, type Theme } from '@/theme/use-theme';

import { GlassSurface } from './glass-surface';
import { GrabHandle } from './grab-handle';

export type SheetSize = 'short' | 'tall';
export type SheetMaterial = 'glass' | 'solid';

export type SheetProps = {
  children?: ReactNode;
  size?: SheetSize;
  material?: SheetMaterial;
  showHandle?: boolean;
  handleLabel?: string;
  onHandlePress?: () => void;
};

function radiusFor(short: boolean, glass: boolean, theme: Theme): number {
  return short && glass ? theme.radius.floatingSheet : theme.radius.sheet;
}

export function Sheet({
  children,
  size = 'tall',
  material = 'solid',
  showHandle = true,
  handleLabel,
  onHandlePress,
}: SheetProps) {
  const theme = useTheme();
  const insets = useContext(SafeAreaInsetsContext);
  const bottom = insets?.bottom ?? 0;
  const glass = material === 'glass';
  const short = size === 'short';
  const radius = radiusFor(short, glass, theme);
  const handleVariant = glass ? 'glass' : 'sheet';
  const glassRadius: RadiusName = short ? 'floatingSheet' : 'sheet';
  const content = (
    <>
      {showHandle ? (
        <View style={styles.handle}>
          <GrabHandle variant={handleVariant} label={handleLabel} onPress={onHandlePress} />
        </View>
      ) : null}
      {children}
    </>
  );

  if (glass) {
    return (
      <View style={{ paddingBottom: bottom }}>
        <GlassSurface variant="shortSheet" radius={glassRadius}>
          <View style={{ paddingTop: theme.padding.sheetTop, paddingHorizontal: theme.size.sideMargin }}>
            {content}
          </View>
        </GlassSurface>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.solid,
        {
          borderTopLeftRadius: radius,
          borderTopRightRadius: radius,
          backgroundColor: theme.color.page,
          paddingTop: theme.padding.sheetTop,
          paddingHorizontal: theme.size.sideMargin,
          paddingBottom: bottom,
        },
      ]}
    >
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  solid: { width: '100%', overflow: 'hidden' },
  handle: { alignItems: 'center' },
});
