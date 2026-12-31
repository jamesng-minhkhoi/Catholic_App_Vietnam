import type { ReactNode } from 'react';
import type { AccessibilityRole } from 'react-native';
import { Pressable } from 'react-native';
import Animated from 'react-native-reanimated';

import { useTheme } from '@/theme/use-theme';

import { useTappable, type TappableScale } from './parts/use-tappable';

export type PressProps = {
  children?: ReactNode;
  label: string;
  role?: AccessibilityRole;
  disabled?: boolean;
  selected?: boolean;
  checked?: boolean;
  busy?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  scale?: TappableScale;
  fill?: boolean;
  square?: boolean;
  onBounds?: (bounds: { x: number; width: number }) => void;
};

export function Press({
  children,
  label,
  role,
  disabled,
  selected,
  checked,
  busy,
  onPress,
  onLongPress,
  scale,
  fill,
  square,
  onBounds,
}: PressProps) {
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label,
    role,
    disabled,
    selected,
    checked,
    busy,
    scale,
    onPress,
    onLongPress,
  });

  const layout = {
    minHeight: theme.size.touchMin,
    minWidth: theme.size.touchMin,
    flex: fill ? 1 : undefined,
  };

  return (
    <Animated.View onLayout={onBounds ? ({ nativeEvent: { layout } }) => onBounds({ x: layout.x, width: layout.width }) : undefined}
      style={[layout, square ? { aspectRatio: 1 } : null, focusStyle, animatedStyle]}>
      <Pressable {...pressableProps} style={{ alignItems: 'center', justifyContent: 'center', minHeight: theme.size.touchMin }}>
        {children}
      </Pressable>
    </Animated.View>
  );
}
