import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ResultRow } from '@/components/result-row';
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

describe('ResultRow', () => {
  test('shows details and fires onPress', async () => {
    const onPress = jest.fn();
    await render(
      <ResultRow
        name="Nha tho Duc Ba"
        address="Quan 1"
        time="18:00"
        timeLabel="Le chieu"
        noTimeLabel="Khong co le"
        onPress={onPress}
      />,
    );
    expect(screen.getByText('Nha tho Duc Ba')).toBeOnTheScreen();
    expect(screen.getByText('18:00')).toBeOnTheScreen();
    expect(screen.getByText('18:00')).toHaveStyle({ color: tokens.color.text.light });
    await fireEvent.press(screen.getByRole('button', { name: 'Nha tho Duc Ba, Quan 1, Le chieu, 18:00' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('marks the next Mass in red', async () => {
    await render(
      <ResultRow name="Nha tho Duc Ba" address="Quan 1" time="17:30" noTimeLabel="Khong co le" soonest />,
    );
    expect(screen.getByText('17:30')).toHaveStyle({ color: tokens.color.red.light });
  });

  test('shows the no-time label without a time', async () => {
    await render(
      <ResultRow name="Nha tho Duc Ba" address="Quan 1" noTimeLabel="Khong co le" />,
    );
    expect(screen.getByText('Khong co le')).toBeOnTheScreen();
  });
});
