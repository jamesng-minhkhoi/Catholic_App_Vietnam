import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react-native';

import { SavedNotice } from '@/components/saved-notice';

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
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

describe('SavedNotice', () => {
  test('shows both lines', async () => {
    await render(<SavedNotice title="Khong co mang" detail="Dang dung ban luu" />);
    expect(screen.getByText('Khong co mang')).toBeOnTheScreen();
    expect(screen.getByText('Dang dung ban luu')).toBeOnTheScreen();
  });

  test('shows only the title when there is no detail', async () => {
    await render(<SavedNotice icon="clock" title="Du lieu cu" />);
    expect(screen.getByText('Du lieu cu')).toBeOnTheScreen();
  });
});
