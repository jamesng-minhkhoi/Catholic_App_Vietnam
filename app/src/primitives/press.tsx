import type { ReactNode } from 'react';
import type { AccessibilityRole } from 'react-native';
import { Platform, Pressable } from 'react-native';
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
  compact?: boolean;
  preview?: 'rest' | 'pressed';
  onBounds?: (bounds: { x: number; width: number }) => void;
};

function previewStyle(preview: PressProps['preview'], theme: ReturnType<typeof useTheme>) {
  if (preview === 'pressed') return { backgroundColor: theme.color.havenStep, borderRadius: theme.radius.pill };
}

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
  square, compact, preview,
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

  const minHeight = compact ? undefined : preview && Platform.OS === 'android' ? theme.size.avatar : theme.size.touchMin;
  const hitSlop = compact ? { top: theme.space.s12, bottom: theme.space.s12, left: theme.space.s8, right: theme.space.s8 } : undefined;
  const layout = {
    ...previewStyle(preview, theme),
    minHeight,
    minWidth: compact ? undefined : theme.size.touchMin,
    flex: fill ? 1 : undefined,
  };

  return (
    <Animated.View onLayout={onBounds ? ({ nativeEvent: { layout } }) => onBounds({ x: layout.x, width: layout.width }) : undefined}
      style={[layout, square ? { aspectRatio: 1 } : null, focusStyle, animatedStyle]}>
      <Pressable {...pressableProps} hitSlop={hitSlop} style={{ alignItems: 'center', justifyContent: 'center', minHeight }}>
        {children}
      </Pressable>
    </Animated.View>
  );
}
