import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { StatTile } from '@/components/stat-tile';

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

describe('StatTile', () => {
  test('shows value and label and fires onPress', async () => {
    const onPress = jest.fn();
    await render(<StatTile value="5" label="Nha tho" onPress={onPress} />);
    expect(screen.getByText('5')).toBeOnTheScreen();
    expect(screen.getByText('Nha tho')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Nha tho, 5' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('shows empty value without number', async () => {
    await render(<StatTile label="Nha tho" highlight />);
    expect(screen.getByText('Nha tho')).toBeOnTheScreen();
  });
});
