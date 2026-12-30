import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { motion } from '@/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** 0.97 for wide parts, 0.95 for round ones. */
  to?: number;
};

/** transitions.dev "Button press": 80 ms in, 150 ms out. */
export function Press({ to = 0.97, style, children, ...rest }: Props) {
  const down = useSharedValue(0);
  const reduced = useReducedMotion();
  const animated = useAnimatedStyle(() =>
    reduced ? { opacity: 1 - down.value * 0.3 } : { transform: [{ scale: 1 - down.value * (1 - to) }] },
  );
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      onPressIn={() => down.set(withTiming(1, { duration: motion.press }))}
      onPressOut={() => down.set(withTiming(0, { duration: motion.release }))}
      style={[style, animated]}>
      {children}
    </AnimatedPressable>
  );
}
