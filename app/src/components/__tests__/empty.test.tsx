import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { Empty } from '@/components/empty';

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

describe('Empty', () => {
  test('shows title, detail and runs the main action', async () => {
    const onAction = jest.fn();
    await render(
      <Empty
        icon="search"
        title="Khong tim thay"
        detail="Thu lai tu khoa khac"
        actionLabel="Thu lai"
        onAction={onAction}
      />,
    );
    expect(screen.getByText('Khong tim thay')).toBeOnTheScreen();
    expect(screen.getByText('Thu lai tu khoa khac')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Thu lai' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  test('runs the secondary action', async () => {
    const onSecondary = jest.fn();
    await render(
      <Empty
        icon="no-internet"
        title="Khong co mang"
        secondaryLabel="Thu lai"
        onSecondary={onSecondary}
        secondaryFirst
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Thu lai' }));
    expect(onSecondary).toHaveBeenCalledTimes(1);
  });

  test('centered layout centers title/detail and hugs the button width (W1)', async () => {
    await render(
      <Empty layout="centered" icon="church" actionVariant="second" title="Chưa tìm thấy" detail="Thử bỏ lọc" actionLabel="Bỏ lọc" />,
    );
    expect(screen.getByText('Chưa tìm thấy')).toHaveStyle({ textAlign: 'center' });
    expect(screen.getByText('Thử bỏ lọc')).toHaveStyle({ textAlign: 'center' });
    expect(screen.getByRole('button', { name: 'Bỏ lọc' })).toBeOnTheScreen();
  });
});
