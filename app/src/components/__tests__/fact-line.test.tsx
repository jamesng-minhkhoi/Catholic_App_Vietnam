import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { FactLine } from '@/components/fact-line';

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

describe('FactLine', () => {
  test('shows value and runs the action', async () => {
    const onAction = jest.fn();
    await render(
      <FactLine icon="clock" value="18:00" actionLabel="Bao gio sai" onAction={onAction} />,
    );
    expect(screen.getByText('18:00')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Bao gio sai' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  test('renders labelled schedule lines with the right-edge action', async () => {
    const onAction = jest.fn();
    await render(
      <FactLine
        icon="clock"
        lines={[
          { label: 'Ngay thuong', value: '06:30' },
          { label: 'Chua nhat', value: '08:00' },
        ]}
        actionLabel="Bao gio sai"
        onAction={onAction}
      />,
    );
    expect(screen.getByText('Ngay thuong')).toBeOnTheScreen();
    expect(screen.getByText('08:00')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Bao gio sai' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  test('renders nothing without a value', async () => {
    await render(<FactLine icon="clock" actionLabel="Bao gio sai" />);
    expect(screen.queryByText('Bao gio sai')).toBeNull();
  });
});
