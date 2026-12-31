import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { timingConfig, useReducedMotionSafe } from '@/theme/motion';
import { tokens } from '@/theme/tokens.generated';
import { useTheme, type Theme } from '@/theme/use-theme';

import { Icon } from './icon';

export type RadioMarkProps = {
  checked?: boolean;
  done?: boolean;
  label?: string;
};

function useRadioAnimation(checked: boolean, reducedMotion: boolean) {
  const ring = useSharedValue(checked ? 1 : 0);
  const dot = useSharedValue(checked ? 1 : 0);
  const ringStyle = useAnimatedStyle(() => ({ opacity: ring.value, transform: [{ scale: ring.value }] }));
  const dotStyle = useAnimatedStyle(() => ({ opacity: dot.value, transform: [{ scale: dot.value }] }));
  useEffect(() => {
    if (reducedMotion) {
      ring.set(checked ? 1 : 0);
      dot.set(checked ? 1 : 0);
      return;
    }
    ring.set(withTiming(checked ? 1 : 0, timingConfig(tokens.motion.radioRingMs)));
    dot.set(checked
      ? withDelay(tokens.motion.radioRingMs, withTiming(1, timingConfig(tokens.motion.radioDotMs)))
      : withTiming(0, timingConfig(tokens.motion.radioRingMs)));
  }, [checked, reducedMotion, ring, dot]);
  return { ringStyle, dotStyle };
}

function frameFor(theme: Theme, size: number) {
  return {
    width: size,
    height: size,
    borderRadius: theme.radius.circle,
    borderWidth: theme.size.timelineLine,
    borderColor: theme.color.iconMuted,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };
}

export function RadioMark({ checked, done, label }: RadioMarkProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotionSafe();
  const on = Boolean(checked);
  const { ringStyle, dotStyle } = useRadioAnimation(on, reducedMotion);
  const size = theme.size.iconLarge;

  if (done) {
    return (
      <View accessible={Boolean(label)} accessibilityRole="image" accessibilityLabel={label} style={{ width: size, height: size }}>
        <Icon name="done-solid" size="iconLarge" tone="text" />
      </View>
    );
  }

  return (
    <View accessible={Boolean(label)} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: on }} style={frameFor(theme, size)}>
      <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: theme.radius.circle, backgroundColor: theme.color.red }, ringStyle]} />
      <Animated.View style={[{ width: theme.space.s8, height: theme.space.s8, borderRadius: theme.radius.circle, backgroundColor: theme.color.onRed }, dotStyle]} />
    </View>
  );
}
