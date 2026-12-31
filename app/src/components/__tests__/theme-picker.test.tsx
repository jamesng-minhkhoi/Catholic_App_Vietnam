import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ThemePicker } from '@/components/theme-picker';
import { tokens } from '@/theme/tokens.generated';

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    Easing: { bezier: () => (value: number) => value, inOut: () => (value: number) => value },
    cancelAnimation: jest.fn(),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => false,
    useSharedValue: (value: unknown) => ({ value, get: () => value, set: jest.fn() }),
    withTiming: (value: unknown) => value,
  };
});

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: { children?: ReactNode }) => props.children,
}));

describe('ThemePicker', () => {
  test('marks the chosen tile and selects dark', async () => {
    const onChange = jest.fn();
    await render(
      <ThemePicker
        lightLabel="Sang"
        darkLabel="Toi"
        glyph="Aa"
        value="light"
        onChange={onChange}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Sang', checked: true })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: 'Toi' }));
    expect(onChange).toHaveBeenCalledWith('dark');
  });

  test('previews each tile in its own theme', async () => {
    await render(
      <ThemePicker lightLabel="Sang" darkLabel="Toi" glyph="Aa" value="light" />,
    );
    expect(screen.getByText('Sang')).toHaveStyle({ color: tokens.color.text.light });
    expect(screen.getByText('Toi')).toHaveStyle({ color: tokens.color.text.dark });
    expect(screen.container.queryAll((node) => {
      const style = node.props.style ? StyleSheet.flatten(node.props.style) : null;
      return style?.backgroundColor === tokens.color.page.light;
    })).toHaveLength(1);
    expect(screen.container.queryAll((node) => {
      const style = node.props.style ? StyleSheet.flatten(node.props.style) : null;
      return style?.backgroundColor === tokens.color.group.dark;
    })).toHaveLength(1);
  });
});
