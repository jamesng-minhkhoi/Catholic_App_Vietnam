import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { timingConfig, useReducedMotionSafe } from '@/theme/motion';
import { tokens } from '@/theme/tokens.generated';
import { useTheme, type Theme } from '@/theme/use-theme';

export type SkeletonShape = 'fill' | 'photo' | 'churchPhoto' | 'group' | 'line' | 'circle';

export const SKELETON_PULSE_MIN_OPACITY = 0.4;

export type SkeletonProps = {
  shape?: SkeletonShape;
  active?: boolean;
};

function shapeStyle(shape: SkeletonShape, theme: Theme) {
  if (shape === 'fill') return StyleSheet.absoluteFill;
  if (shape === 'circle') {
    const side = theme.size.avatar;
    return { width: side, height: side, borderRadius: theme.radius.circle };
  }
  if (shape === 'photo') {
    return { width: '100%' as const, height: theme.size.feastCard, borderRadius: theme.radius.photo };
  }
  if (shape === 'churchPhoto') {
    return { width: '100%' as const, height: theme.size.churchPhotoHeight, borderRadius: theme.radius.photo };
  }
  if (shape === 'line') {
    return { width: '100%' as const, height: theme.space.s12, borderRadius: theme.radius.pill };
  }
  return { width: '100%' as const, minHeight: theme.size.rowMin, borderRadius: theme.radius.group };
}

export function Skeleton({ shape = 'group', active = true }: SkeletonProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotionSafe();
  const pulse = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));
  const base = shapeStyle(shape, theme);

  useEffect(() => {
    if (!active || reducedMotion) {
      cancelAnimation(pulse);
      pulse.set(1);
      return undefined;
    }
    pulse.set(1);
    pulse.set(withSequence(
      withTiming(SKELETON_PULSE_MIN_OPACITY, timingConfig(tokens.motion.slowMs)),
      withTiming(1, timingConfig(tokens.motion.slowMs)),
    ));
    return () => cancelAnimation(pulse);
  }, [active, pulse, reducedMotion]);

  return (
    <Animated.View
      accessible={false}
      style={[base, { backgroundColor: theme.color.skeleton }, animatedStyle]}
    />
  );
}
