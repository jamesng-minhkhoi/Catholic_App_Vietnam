import { describe, expect, jest, test } from '@jest/globals';
import { ReduceMotion, withTiming, withDelay } from 'react-native-reanimated';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Message } from '@/components/message';
let mockReduced = false;

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    ReduceMotion: { Never: 'never' },
    Easing: { bezier: () => (value: number) => value, inOut: () => (value: number) => value, ease: (value: number) => value },
    cancelAnimation: jest.fn(),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => mockReduced,
    useSharedValue: (value: number) => ({ value, get: () => value, set: jest.fn() }),
    withDelay: jest.fn((_delay: number, value: number) => value),
    withRepeat: (value: number) => value,
    withSequence: (value: number) => value,
    runOnJS: (fn: unknown) => fn,
    withTiming: jest.fn((value: number) => value),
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

test('dismisses only after the five-second hold and exit', async () => {
  const dismissed = jest.fn();
  await render(<Message message="Saved" onDismiss={dismissed} />);
  expect(withDelay).toHaveBeenCalledWith(5000, 0, ReduceMotion.Never);
  expect(withTiming).toHaveBeenCalledWith(1, expect.objectContaining({ duration: 350 }));
  expect(withTiming).toHaveBeenCalledWith(0, expect.objectContaining({ duration: 250 }), expect.any(Function));
  expect(dismissed).not.toHaveBeenCalled();
  const finish = jest.mocked(withTiming).mock.calls.at(-1)?.[2];
  await act(() => { finish?.(true); });
  expect(dismissed).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Saved')).toBeNull();
});


test('reduced-motion toast remains readable for its full hold without animation', async () => {
  mockReduced = true;
  jest.useFakeTimers();
  jest.mocked(withTiming).mockClear();
  const dismissed = jest.fn();
  try {
    await render(<Message message="Saved" onDismiss={dismissed} />);
    expect(withTiming).not.toHaveBeenCalled();
    await act(() => { jest.advanceTimersByTime(4999); });
    expect(dismissed).not.toHaveBeenCalled();
    await act(() => { jest.advanceTimersByTime(1); });
    expect(dismissed).toHaveBeenCalledTimes(1);
  } finally { mockReduced = false; jest.useRealTimers(); }
});
