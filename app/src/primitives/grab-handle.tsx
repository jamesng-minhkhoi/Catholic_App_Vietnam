import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useTheme } from '@/theme/use-theme';

import { useTappable } from './parts/use-tappable';

export type GrabHandleVariant = 'calendar' | 'sheet' | 'glass';

export type GrabHandleProps = {
  variant?: GrabHandleVariant;
  label?: string;
  onPress?: () => void;
  compact?: boolean;
};

export function GrabHandle({ variant = 'sheet', label, onPress, compact }: GrabHandleProps) {
  const theme = useTheme();
  const interactive = variant === 'calendar' && Boolean(onPress);
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label: label ?? '',
    disabled: !interactive,
    onPress,
  });
  const color =
    variant === 'calendar'
      ? theme.color.handleCalendar
      : variant === 'glass'
        ? theme.color.handleOnGlass
        : theme.color.handleSheet;
  const [barWidth, barHeight] = theme.size.handle;
  const bar = {
    width: barWidth,
    height: barHeight,
    borderRadius: theme.radius.handle,
    backgroundColor: color,
  };

  const touch = {
    minWidth: theme.size.touchMin,
    minHeight: theme.size.touchMin,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };

  if (!interactive) {
    return (
      <View style={compact ? { alignItems: 'center', justifyContent: 'center', height: barHeight } : touch}
        accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={bar} />
      </View>
    );
  }

  return (
    <Animated.View style={[touch, focusStyle, animatedStyle]}>
      <Pressable {...pressableProps} style={touch}>
        <View style={[bar, { marginBottom: theme.gap.chipEmoji }]} />
      </Pressable>
    </Animated.View>
  );
}
