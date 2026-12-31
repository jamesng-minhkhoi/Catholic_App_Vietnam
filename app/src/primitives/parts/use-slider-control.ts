import { useCallback, useMemo } from 'react';
import { PanResponder } from 'react-native';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { timingConfig, useReducedMotionSafe } from '@/theme/motion';
import { tokens } from '@/theme/tokens.generated';

import { snap } from './slider-math';

export type SliderControlOptions = {
  value: number;
  min: number;
  max: number;
  step: number;
  trackWidth: number;
  disabled?: boolean;
  onChange: (value: number) => void;
};

export function useSliderControl({ value, min, max, step, trackWidth, disabled, onChange }: SliderControlOptions) {
  const reducedMotion = useReducedMotionSafe();
  const thumbScale = useSharedValue<number>(1);

  const updateFromX = useCallback((x: number) => {
    if (disabled || trackWidth <= 0) return;
    const ratio = Math.min(1, Math.max(0, x / trackWidth));
    onChange(snap(min + ratio * (max - min), min, max, step));
  }, [disabled, max, min, onChange, step, trackWidth]);

  const grow = useCallback(() => {
    if (!reducedMotion) thumbScale.set(withTiming(tokens.motion.sliderGrabScale, timingConfig(tokens.motion.sliderGrabMs)));
  }, [reducedMotion, thumbScale]);

  const settle = useCallback(() => {
    if (!reducedMotion) thumbScale.set(withTiming(1, timingConfig(tokens.motion.sliderSnapMs)));
  }, [reducedMotion, thumbScale]);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !disabled,
    onMoveShouldSetPanResponder: () => !disabled,
    onPanResponderGrant: (event) => {
      grow();
      updateFromX(event.nativeEvent.locationX);
    },
    onPanResponderMove: (event) => updateFromX(event.nativeEvent.locationX),
    onPanResponderRelease: settle,
    onPanResponderTerminate: settle,
  }), [disabled, grow, settle, updateFromX]);

  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ scale: thumbScale.value }] }));

  const adjust = useCallback((direction: 'increment' | 'decrement') => {
    if (disabled) return;
    const next = snap(value + (direction === 'increment' ? step : -step), min, max, step);
    if (next !== value) onChange(next);
  }, [disabled, max, min, onChange, step, value]);

  return { panHandlers: panResponder.panHandlers, thumbStyle, adjust };
}
