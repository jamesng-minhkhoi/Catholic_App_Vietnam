import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/use-theme';
import { PhotoFill, type PhotoFillProps } from './photo-fill';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { useReducedMotionSafe } from '@/theme/motion';
import { AppText } from '../app-text';

export type PhotoOffset = SharedValue<number>;

type BackdropProps = PhotoFillProps & {
  label: string;
  children: ReactNode;
  scrollOffset?: PhotoOffset;
  smallTitle?: string;
};

export function PhotoBackdrop({ source, label, children, scrollOffset, smallTitle }: BackdropProps) {
  const theme = useTheme();
  const reduced = useReducedMotionSafe();
  const height = theme.edge.photoWordsHeight;
  const photo = useAnimatedStyle(() => ({
    top: reduced ? 0 : Math.min(0, scrollOffset?.get() ?? 0),
  }));
  const title = useAnimatedStyle(() => {
    const y = Math.max(0, scrollOffset?.get() ?? 0);
    return { opacity: Math.min(1, y / height), transform: [{ translateY: y }] };
  });
  return (
    <View style={{ minHeight: theme.edge.photoWordsHeight, justifyContent: 'flex-end', paddingBottom: theme.size.sheetOverlapMin }}>
      <Animated.View pointerEvents="none" accessible accessibilityRole="image" accessibilityLabel={label} style={[StyleSheet.absoluteFill, photo]}>
        <PhotoFill source={source} gradient="photoHeroScrim" />
      </Animated.View>
      {children}
      {scrollOffset && smallTitle ? (
        <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={[styles.caption, title]}>
          <AppText type="label" align="center" tone="onPhoto">{smallTitle}</AppText>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ caption: { position: 'absolute', top: 0, left: 0, right: 0 } });
