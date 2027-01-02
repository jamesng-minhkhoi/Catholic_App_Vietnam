import { useContext, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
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
  compactTop?: boolean;
  handleLabel?: string;
  onHandlePress?: () => void;
};

function radiusFor(short: boolean, glass: boolean, theme: Theme): number {
  return short && glass ? theme.radius.floatingSheet : theme.radius.sheet;
}

function glassRadiusFor(size: SheetSize) {
  return size === 'short' ? 'floatingSheet' : 'sheet';
}

function solidStyle(short: boolean) {
  return short ? styles.solid : [styles.solid, styles.tall];
}

function solidMetrics(compactTop: boolean, theme: Theme) {
  return {
    paddingTop: compactTop ? theme.space.s8 : theme.padding.sheetTop,
    handleStyle: compactTop ? [styles.handle, { marginBottom: theme.gap.groupTight }] : styles.handle,
  };
}

function renderHandle(props: Pick<SheetProps, 'showHandle' | 'compactTop' | 'handleLabel' | 'onHandlePress'>, glass: boolean, handleStyle: object) {
  if (props.showHandle === false) return null;
  return (
    <View style={handleStyle}>
      <GrabHandle variant={glass ? 'glass' : 'sheet'} compact={props.compactTop} label={props.handleLabel} onPress={props.onHandlePress} />
    </View>
  );
}

export function Sheet({
  children,
  size = 'tall',
  material = 'solid',
  showHandle = true,
  compactTop = false,
  handleLabel,
  onHandlePress,
}: SheetProps) {
  const theme = useTheme();
  const insets = useContext(SafeAreaInsetsContext);
  const bottom = insets?.bottom ?? 0;
  const glass = material === 'glass';
  const short = size === 'short';
  const radius = radiusFor(short, glass, theme);
  const glassRadius: RadiusName = glassRadiusFor(size);
  const { paddingTop, handleStyle } = solidMetrics(compactTop, theme);
  const content = (
    <>
      {renderHandle({ showHandle, compactTop, handleLabel, onHandlePress }, glass, handleStyle)}
      {short ? <ScrollView keyboardShouldPersistTaps="handled">{children}</ScrollView> : children}
    </>
  );

  if (glass) {
    return (
      <View style={{ paddingBottom: bottom }}>
        <GlassSurface variant="shortSheet" radius={glassRadius}>
          <View style={{ paddingTop: theme.space.s16, paddingHorizontal: theme.size.sideMargin }}>
            {content}
          </View>
        </GlassSurface>
      </View>
    );
  }

  return (
    <View
      style={[
        solidStyle(short),
        {
          borderTopLeftRadius: radius,
          borderTopRightRadius: radius,
          backgroundColor: theme.color.page,
          paddingTop,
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
  tall: { flex: 1 },
  handle: { alignItems: 'center' },
});
