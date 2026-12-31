import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { HeroContinueRow } from '@/components/hero-continue-row';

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

describe('HeroContinueRow', () => {
  test('hides when there is nothing to continue', async () => {
    await render(<HeroContinueRow label="Doc tiep" title="Gio-an 3" hidden />);
    expect(screen.toJSON()).toBeNull();
  });

  test('opens the continued reading', async () => {
    const onPress = jest.fn();
    await render(<HeroContinueRow label="Doc tiep" title="Gio-an 3" subtitle="Doc tiep tu cau 16" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Doc tiep' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Gio-an 3')).toBeOnTheScreen();
  });
});
