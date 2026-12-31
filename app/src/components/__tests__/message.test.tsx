import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { Message } from '@/components/message';

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    Easing: { bezier: () => (value: number) => value, inOut: () => (value: number) => value, ease: (value: number) => value },
    cancelAnimation: jest.fn(),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => false,
    useSharedValue: (value: number) => ({ value, get: () => value, set: jest.fn() }),
    withDelay: (_delay: number, value: number) => value,
    withRepeat: (value: number) => value,
    withSequence: (value: number) => value,
    withTiming: (value: number) => value,
  };
});

describe('Message', () => {
  test('stays hidden when not visible', async () => {
    await render(<Message message="Da xoa" visible={false} />);
    expect(screen.toJSON()).toBeNull();
  });

  test('shows its message and sends the action', async () => {
    const onAction = jest.fn();
    await render(<Message message="Da xoa" actionLabel="Hoan tac" onAction={onAction} />);
    expect(screen.getByText('Da xoa')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Hoan tac' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
