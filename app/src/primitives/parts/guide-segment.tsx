import { useEffect } from 'react';
import Svg, { Circle } from 'react-native-svg';
import { StyleSheet, View } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { timingConfig, useReducedMotionSafe } from '@/theme/motion';
import { useTheme } from '@/theme/use-theme';

const SEGMENTS = 6;
const SEGMENT_DEGREES = 360 / SEGMENTS;
const GAP_DEGREES = 14;
const START_DEGREES = -90;


type SegmentProps = { index: number; current: number; diameter: number; stroke: number; circumference: number; length: number };

export function GuideSegment({ index, current, diameter, stroke, circumference, length }: SegmentProps) {
  const theme = useTheme();
  const reduce = useReducedMotionSafe();
  const filled = index < current;
  const progress = useSharedValue(filled && index !== current - 1 ? 1 : 0);
  useEffect(() => {
    const next = filled ? 1 : 0;
    progress.set(reduce ? next : withTiming(next, { ...timingConfig('slow'), reduceMotion: ReduceMotion.System }));
  }, [filled, progress, reduce]);
  const animatedStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const center = diameter / 2;
  const radius = center - stroke / 2;
  const rotate = START_DEGREES + index * SEGMENT_DEGREES + GAP_DEGREES / 2;
  const arc = { cx: center, cy: center, r: radius, strokeWidth: stroke, strokeLinecap: 'round' as const, fill: 'none',
    strokeDasharray: [length, circumference - length], rotation: rotate, originX: center, originY: center };
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Svg width={diameter} height={diameter}><Circle {...arc} stroke={theme.color.trackOff} /></Svg>
    <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
      <Svg width={diameter} height={diameter}><Circle {...arc} stroke={theme.color.trackFill} /></Svg>
    </Animated.View>
  </View>;
}
