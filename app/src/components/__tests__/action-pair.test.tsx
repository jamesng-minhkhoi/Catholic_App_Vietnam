import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { Dimensions } from 'react-native';
import { ActionPair } from '@/components/action-pair';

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

describe('ActionPair', () => {
  test('sends secondary and main presses', async () => {
    const onSecondaryPress = jest.fn();
    const onMainPress = jest.fn();
    await render(<ActionPair secondaryLabel="Huy" mainLabel="Luu" onSecondaryPress={onSecondaryPress} onMainPress={onMainPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Huy' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Luu' }));
    expect(onSecondaryPress).toHaveBeenCalledTimes(1);
    expect(onMainPress).toHaveBeenCalledTimes(1);
  });

  test('keeps main busy state and stacked labels', async () => {
    await render(<ActionPair secondaryLabel="Huy" mainLabel="Luu" mainBusy mainBusyLabel="Dang luu" stacked />);
    expect(screen.getByRole('button', { name: 'Dang luu' }).props.accessibilityState.busy).toBe(true);
    expect(screen.getByRole('button', { name: 'Huy' })).toBeOnTheScreen();
  });
});

test('puts the main action first at double text size', async () => {
  const window = Dimensions.get('window');
  const dimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({ ...window, fontScale: 2 });
  try {
    await render(<ActionPair secondaryLabel="Huy" mainLabel="Luu" />);
    expect(screen.getAllByRole('button')[0]).toHaveAccessibleName('Luu');
    expect(screen.root).toHaveStyle({ flexDirection: 'column' });
  } finally {
    dimensions.mockRestore();
  }
});
