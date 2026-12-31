import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { FloatingMapButton } from '@/components/floating-map-button';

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

describe('FloatingMapButton', () => {
  test('shows the label and fires onPress', async () => {
    const onPress = jest.fn();
    await render(<FloatingMapButton label="Ban do" onPress={onPress} />);
    expect(screen.getByText('Ban do')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Ban do' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('respects disabled', async () => {
    const onPress = jest.fn();
    await render(<FloatingMapButton label="Ban do" disabled onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Ban do' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});
