import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { DownloadRow, type DownloadRowProps } from '@/components/download-row';

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    ReduceMotion: { Never: 'never' },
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

describe('DownloadRow', () => {
  test('shows a downloading row with progress and stops it', async () => {
    const onStop = jest.fn();
    await render(
      <DownloadRow
        title="Kinh Thanh"
        detail="12 MB"
        state="downloading"
        progress={40}
        progressLabel="Dang tai Kinh Thanh"
        stopLabel="Dung tai"
        onStop={onStop}
      />,
    );
    expect(screen.getByText('Kinh Thanh')).toBeOnTheScreen();
    expect(screen.getByRole('progressbar', { name: 'Dang tai Kinh Thanh' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Dung tai' }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  test('shows a retry action when failed', async () => {
    const onRetry = jest.fn();
    await render(
      <DownloadRow title="Kinh Thanh" state="failed" retryLabel="Thu lai" onRetry={onRetry} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Thu lai' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('shows the done state', async () => {
    await render(<DownloadRow title="Kinh Thanh" state="done" statusLabel="Da tai" />);
    expect(screen.getByText('Kinh Thanh')).toBeOnTheScreen();
    expect(screen.getByLabelText('Da tai')).toBeOnTheScreen();
  });
});

test.each(['waiting', 'outdated'] as const)('speaks the %s status', async state => {
  await render(<DownloadRow title="Book" state={state} statusLabel="Status" />);
  expect(screen.getByLabelText('Status')).toBeOnTheScreen();
});

test('each actionable or pending download requires its own label', () => {
  type MissingLabel<S> = { title: string; state: S } extends DownloadRowProps ? true : false;
  const acceptsMissing: [MissingLabel<'downloading'>, MissingLabel<'waiting'>, MissingLabel<'outdated'>] =
    [false, false, false];
  expect(acceptsMissing).toEqual([false, false, false]);
});
