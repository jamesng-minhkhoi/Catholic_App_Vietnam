import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { timingConfig, useReducedMotionSafe } from '@/theme/motion';
import { tokens } from '@/theme/tokens.generated';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Icon } from './icon';

export type FieldErrorProps = {
  message?: string;
};

const SHAKE_AMPLITUDE = tokens.motion.pageSlidePx;
const SHAKE_LEGS = 5;

export function FieldError({ message }: FieldErrorProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotionSafe();
  const translateX = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }));

  useEffect(() => {
    if (!message || reducedMotion) {
      translateX.set(0);
      return;
    }
    const config = timingConfig(tokens.motion.errorShakeMs / SHAKE_LEGS);
    translateX.set(withSequence(
      withTiming(-SHAKE_AMPLITUDE, config),
      withTiming(SHAKE_AMPLITUDE, config),
      withTiming(-SHAKE_AMPLITUDE, config),
      withTiming(SHAKE_AMPLITUDE, config),
      withTiming(0, config),
    ));
  }, [message, reducedMotion, translateX]);

  if (!message) return null;

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[styles.row, { gap: theme.gap.rowAccessory }, animatedStyle]}
    >
      <Icon name="info" size="iconSmall" tone="textQuiet" />
      <AppText type="label" tone="text">{message}</AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', width: '100%' },
});
