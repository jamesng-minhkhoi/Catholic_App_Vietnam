import { useEffect } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { timingConfig, useReducedMotionSafe } from '@/theme/motion';
import { useTheme } from '@/theme/use-theme';

export type TabBounds = { x: number; width: number };

export function TabIndicator({ bounds }: { bounds: TabBounds }) {
  const theme = useTheme();
  const reduced = useReducedMotionSafe();
  const position = useSharedValue(bounds);
  useEffect(() => {
    position.set(reduced ? bounds : withTiming(bounds, timingConfig('fast')));
  }, [bounds, position, reduced]);
  const style = useAnimatedStyle(() => ({
    width: position.get().width,
    transform: [{ translateX: position.get().x }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[{
      position: 'absolute', bottom: 0, left: 0, height: theme.size.stepTabIndicator, backgroundColor: theme.color.text,
    }, style]} />
  );
}
