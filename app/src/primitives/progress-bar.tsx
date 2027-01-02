import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { timingConfig, useReducedMotionSafe } from '@/theme/motion';
import { tokens } from '@/theme/tokens.generated';
import { useTheme } from '@/theme/use-theme';

export type ProgressBarProps = {
  value: number;
  label?: string;
};

const MIN_PERCENT = 0;
const MAX_PERCENT = 100;

function clamp(value: number): number {
  return Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, value));
}

export function ProgressBar({ value, label }: ProgressBarProps) {
  const theme = useTheme();
  const clamped = clamp(value);
  const reduced = useReducedMotionSafe();
  const progress = useSharedValue(clamped);
  const animatedStyle = useAnimatedStyle(() => ({ width: `${progress.get()}%` }));

  useEffect(() => {
    progress.set(reduced ? clamped : withTiming(clamped, { ...timingConfig(tokens.motion.slowMs), reduceMotion: ReduceMotion.System }));
  }, [clamped, progress, reduced]);

  return (
    <View
      accessible={Boolean(label)}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: MIN_PERCENT, max: MAX_PERCENT, now: clamped }}
      style={{
        width: '100%',
        height: theme.size.progressBar,
        borderRadius: theme.radius.progressBar,
        backgroundColor: theme.color.trackOff,
        overflow: 'hidden',
      }}
    >
      <Animated.View
        style={[
          {
            height: theme.size.progressBar,
            borderRadius: theme.radius.progressBar,
            backgroundColor: theme.color.trackFill,
          },
          animatedStyle,
        ]}
      />
    </View>
  );
}
