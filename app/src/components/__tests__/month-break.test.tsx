import { describe, expect, jest, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import { MonthBreak } from '@/components/month-break';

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

jest.mock('expo-linear-gradient', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { LinearGradient: View };
});

describe('MonthBreak', () => {
  test('renders the month title on the agenda', async () => {
    await render(<MonthBreak title="Thang 1, 2027" />);
    expect(screen.getByText('Thang 1, 2027')).toBeOnTheScreen();
  });

  test('renders the section title', async () => {
    await render(<MonthBreak title="Thang 2, 2027" variant="section" />);
    expect(screen.getByText('Thang 2, 2027')).toBeOnTheScreen();
  });
});
