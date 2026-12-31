import { describe, expect, jest, test } from '@jest/globals';
import { Press } from '@/primitives/press';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { AppText } from '@/primitives/app-text';
import { WhiteSheet } from '@/components/white-sheet';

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

jest.mock('expo-image', () => ({ Image: 'ExpoImage' }));

describe('WhiteSheet', () => {
  test('renders its children on the sheet surface', async () => {
    await render(
      <WhiteSheet>
        <AppText>Sheet body</AppText>
      </WhiteSheet>,
    );
    expect(screen.getByText('Sheet body')).toBeOnTheScreen();
  });
});

test('allows child actions', async () => {
  const onPress = jest.fn();
  await render(
    <WhiteSheet>
      <Press label="Read" onPress={onPress} />
    </WhiteSheet>
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Read' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});
