import { describe, expect, jest, test } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { NightPrayerFooter } from '@/components/night-prayer-footer';
import { tokens } from '@/theme/tokens.generated';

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

describe('NightPrayerFooter', () => {
  test('shows the step and moves next', async () => {
    const onNext = jest.fn();
    await render(
      <NightPrayerFooter stepTitle="Mo dau" stepCounter="1 tren 4" total={4} current={1} nextLabel="Tiep" onNext={onNext} />,
    );
    expect(screen.getByText('1 tren 4')).toBeOnTheScreen();
    expect(screen.getByText('Mo dau')).toHaveStyle({ color: tokens.color.text.dark });
    expect(screen.getByText('1 tren 4')).toHaveStyle({ color: tokens.color.textQuiet.dark });
    const panel = screen.container.queryAll((node) => {
      const style = node.props.style ? StyleSheet.flatten(node.props.style) : null;
      return style?.backgroundColor === tokens.color.group.dark;
    });
    expect(panel).toHaveLength(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Tiep' }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  test('blocks presses while busy', async () => {
    const onNext = jest.fn();
    await render(
      <NightPrayerFooter
        stepTitle="Mo dau"
        stepCounter="1 tren 4"
        total={4}
        current={1}
        nextLabel="Tiep"
        onNext={onNext}
        busy
        busyLabel="Dang chuyen"
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Dang chuyen' }));
    expect(onNext).not.toHaveBeenCalled();
  });
});
