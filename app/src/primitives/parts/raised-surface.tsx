import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAccessibilityFocus } from './use-accessibility-focus';
import Animated from 'react-native-reanimated';

import type { GradientValue, ShadowValue } from '@/theme/use-theme';

export type RaisedSurfaceInput = {
  children?: ReactNode;
  radius: number;
  /** Fixed width and height, for round controls. */
  grow?: boolean;
  side?: number;
  height?: number;
  backgroundColor?: string;
  gradient?: GradientValue | null;
  shadow?: ShadowValue | null;
  focusOutline?: StyleProp<ViewStyle> | null;
  animated?: unknown;
  pressableStyle?: StyleProp<ViewStyle>;
  pressableProps: PressableProps;
  requestAccessibilityFocus?: boolean;
};

export function RaisedSurface({
  children,
  radius,
  grow,
  side,
  height = side,
  backgroundColor,
  gradient,
  shadow,
  focusOutline,
  animated,
  pressableStyle,
  pressableProps, requestAccessibilityFocus,
}: RaisedSurfaceInput) {
  const focusRef = useAccessibilityFocus(requestAccessibilityFocus);
  return (
    <Animated.View style={[styles.shadowHost, shadow ? { boxShadow: shadow } : null, { borderRadius: radius, width: side, height, flexGrow: grow ? 1 : undefined }, focusOutline, animated as StyleProp<ViewStyle>]}>
      <Pressable ref={requestAccessibilityFocus ? focusRef : undefined} {...pressableProps} style={[styles.pressable, pressableStyle, { borderRadius: radius, backgroundColor }]}>
        {gradient ? (
          <LinearGradient
            colors={gradient.colors}
            locations={gradient.locations}
            start={gradient.start}
            end={gradient.end}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        {children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shadowHost: { overflow: 'visible' },
  pressable: { flexGrow: 1, overflow: 'hidden' },
});
