import { expect, jest, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import { ResultRow } from '@/components/result-row';
import { Row } from '@/components/row';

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
    withDelay: (_delay: number, value: unknown) => value,
    withRepeat: (value: unknown) => value,
    withSequence: (...values: unknown[]) => values[values.length - 1],
    withTiming: (value: unknown) => value,
  };
});

jest.mock('expo-linear-gradient', () => ({ LinearGradient: () => null }));

test('a settings row says its value as well as its name', async () => {
  await render(<Row label="Co chu" value="Vua" onPress={() => undefined} />);
  expect(screen.getByLabelText('Co chu, Vua')).toBeTruthy();
});

test('a church row says its address and next time', async () => {
  await render(<ResultRow name="A" address="B" timeLabel="Le ke tiep" time="17:30" onPress={() => undefined} />);
  expect(screen.getByLabelText('A, B, Le ke tiep, 17:30')).toBeTruthy();
});
