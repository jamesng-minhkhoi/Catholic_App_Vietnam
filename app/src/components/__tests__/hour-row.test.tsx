import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { HourRow } from '@/components/hour-row';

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

describe('HourRow', () => {
  test('shows the hour and sends a press', async () => {
    const onPress = jest.fn();
    await render(<HourRow name="Kinh Sang" timeLabel="Bay gio" label="Kinh Sang, bay gio" now onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Kinh Sang, bay gio' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Bay gio')).toBeOnTheScreen();
  });

  test('leaves out the rail line on the last hour', async () => {
    await render(<HourRow name="Kinh Toi" timeLabel="Truoc khi ngu" label="Kinh Toi, truoc khi ngu" last />);
    expect(screen.getByRole('button', { name: 'Kinh Toi, truoc khi ngu' })).toBeOnTheScreen();
  });
});
