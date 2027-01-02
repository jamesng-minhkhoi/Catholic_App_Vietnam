import { useCallback, useEffect, useState } from 'react';
import { type AccessibilityRole, type AccessibilityState } from 'react-native';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { timingConfig, durations, useReducedMotionSafe } from '@/theme/motion';
import { tokens } from '@/theme/tokens.generated';
import { useTheme } from '@/theme/use-theme';

import { focusRingStyle } from './focus';

export type TappableScale = 'press' | 'round';

export type TappableOptions = {
  label: string;
  role?: AccessibilityRole;
  disabled?: boolean;
  selected?: boolean;
  checked?: boolean;
  busy?: boolean;
  scale?: TappableScale;
  onPress?: () => void;
  onLongPress?: () => void;
};

function pressScaleFor(scale: TappableScale): number {
  return scale === 'round' ? tokens.motion.roundPressScale : tokens.motion.pressScale;
}

function stateFor(options: TappableOptions): AccessibilityState {
  const state: AccessibilityState = {};
  if (options.disabled !== undefined || options.busy) state.disabled = Boolean(options.disabled || options.busy);
  if (options.selected !== undefined) state.selected = options.selected;
  if (options.checked !== undefined) state.checked = options.checked;
  if (options.busy !== undefined) state.busy = options.busy;
  return state;
}

export function useTappable(options: TappableOptions) {
  const { label, role = 'button', disabled, busy, scale = 'press', onPress, onLongPress } = options;
  const theme = useTheme();
  const reducedMotion = useReducedMotionSafe();
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const scaleValue = useSharedValue<number>(1);
  useEffect(() => { if (reducedMotion) scaleValue.set(1); }, [reducedMotion, scaleValue]);
  const interactive = !disabled && !busy;
  const pressedScale = pressScaleFor(scale);
  const scaleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleValue.get() }] }));
  const animatedStyle = reducedMotion ? (pressed ? { backgroundColor: theme.color.pressedRow } : {}) : scaleStyle;
  const focusStyle = focusRingStyle(focused, theme.dark);
  const handleFocus = useCallback(() => setFocused(true), []);
  const handleBlur = useCallback(() => setFocused(false), []);

  const handlePressIn = useCallback(() => {
    if (!interactive) return;
    setPressed(true);
    if (!reducedMotion) scaleValue.set(withTiming(pressedScale, timingConfig(durations.press)));
  }, [interactive, pressedScale, reducedMotion, scaleValue]);

  const handlePressOut = useCallback(() => {
    setPressed(false);
    if (!reducedMotion) scaleValue.set(withTiming(1, timingConfig(durations.release)));
  }, [reducedMotion, scaleValue]);

  const pressableProps = {
    accessible: true,
    accessibilityRole: role,
    accessibilityLabel: label,
    accessibilityState: stateFor(options),
    disabled: !interactive,
    onPress: interactive ? onPress : undefined,
    onLongPress: interactive ? onLongPress : undefined,
    onPressIn: handlePressIn,
    onPressOut: handlePressOut,
    onFocus: handleFocus,
    onBlur: handleBlur,
  };

  return { pressed, focused, animatedStyle, focusStyle, pressableProps };
}
