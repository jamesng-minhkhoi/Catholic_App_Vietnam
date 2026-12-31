import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { StepBar } from '@/components/step-bar';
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

describe('StepBar', () => {
  test('exposes progress for screen readers', async () => {
    await render(<StepBar count={4} current={1} label="Buoc" />);
    expect(screen.getByRole('progressbar', { name: 'Buoc' })).toBeOnTheScreen();
    const bar = screen.getByRole('progressbar');
    const filled = bar.queryAll((node) => {
      const style = node.props.style ? StyleSheet.flatten(node.props.style) : null;
      return style?.backgroundColor === tokens.color.trackFill.dark;
    });
    const off = bar.queryAll((node) => {
      const style = node.props.style ? StyleSheet.flatten(node.props.style) : null;
      return style?.backgroundColor === tokens.color.trackOff.dark;
    });
    expect(filled).toHaveLength(2);
    expect(off).toHaveLength(2);
  });

  test('renders without a label', async () => {
    await render(<StepBar count={3} current={0} />);
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});
