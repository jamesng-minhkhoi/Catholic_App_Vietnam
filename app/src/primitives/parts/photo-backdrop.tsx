import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { useContext, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/use-theme';
import { heroOverlap, PhotoFill, type PhotoFillProps } from './photo-fill';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { useReducedMotionSafe } from '@/theme/motion';
import { AppText } from '../app-text';

export type PhotoOffset = SharedValue<number>;

type BackdropProps = PhotoFillProps & {
  variant?: 'hero' | 'church';
  label: string;
  children: ReactNode;
  scrollOffset?: PhotoOffset;
  smallTitle?: string;
};

export function PhotoBackdrop({ variant, source, focal, label, children, scrollOffset, smallTitle }: BackdropProps) {
  const theme = useTheme();
  const top = useContext(SafeAreaInsetsContext)?.top ?? 0;
  const hero = variant === 'hero';
  const minHeight = hero ? theme.size.heroPhotoHeight
    : variant === 'church' ? theme.size.churchPhotoHeight : theme.edge.photoWordsHeight;
  const paddingBottom = hero ? heroOverlap(theme) + theme.space.s24 + theme.gap.tabIconLabel : theme.size.sheetOverlapMin;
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
    <View style={{ minHeight, justifyContent: 'flex-end', paddingTop: hero ? top : 0, paddingBottom }}>
      <Animated.View pointerEvents="none" accessible accessibilityRole="image" accessibilityLabel={label} style={[StyleSheet.absoluteFill, photo]}>
        <PhotoFill focal={focal} source={source} gradient="photoHeroScrim" />
      </Animated.View>
      {children}
      {scrollOffset && smallTitle ? (
        <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={[styles.caption, { top }, title]}>
          <AppText type="label" align="center" tone="onPhoto">{smallTitle}</AppText>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ caption: { position: 'absolute', left: 0, right: 0 } });
