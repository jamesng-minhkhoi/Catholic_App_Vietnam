import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { DayCell } from '@/components/day-cell';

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

describe('DayCell', () => {
  test('shows the day and sends a press', async () => {
    const onPress = jest.fn();
    await render(<DayCell day={30} label="Thu tu 30 thang 12" today greatFeast onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Thu tu 30 thang 12' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('30')).toBeOnTheScreen();
  });

  test('marks the chosen chapter cell', async () => {
    await render(<DayCell day={3} label="Chuong 3" chapter current />);
    const cell = screen.getByRole('button', { name: 'Chuong 3' });
    expect(cell.props.accessibilityState.selected).toBeUndefined();
    expect(screen.getByText('3')).toBeOnTheScreen();
  });
});
