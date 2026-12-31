import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { MapPin } from '@/components/map-pin';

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

describe('MapPin', () => {
  test('shows time and fires onPress', async () => {
    const onPress = jest.fn();
    await render(<MapPin time="18:00" label="Le chieu" chosen onPress={onPress} />);
    expect(screen.getByText('18:00')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Le chieu' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('falls back to the no-time label', async () => {
    await render(<MapPin noTimeLabel="Khong co le" label="Nha tho" />);
    expect(screen.getByText('Khong co le')).toBeOnTheScreen();
  });
});
