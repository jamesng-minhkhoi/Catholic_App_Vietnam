import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { VerseResultRow } from '@/components/verse-result-row';
import { tokens } from '@/theme/tokens.generated';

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
    withTiming: (value: unknown) => value,
  };
});

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: { children?: ReactNode }) => props.children,
}));

describe('VerseResultRow', () => {
  test('shows reference and snippet and fires onPress', async () => {
    const onPress = jest.fn();
    await render(
      <VerseResultRow
        reference="Ga 3,16"
        snippet="Thien Chua yeu the gian"
        onPress={onPress}
      />,
    );
    expect(screen.getByText('Ga 3,16')).toBeOnTheScreen();
    expect(screen.getByText('Thien Chua yeu the gian')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Ga 3,16, Thien Chua yeu the gian' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('highlights the found words in the snippet', async () => {
    await render(
      <VerseResultRow reference="Ga 3,16" snippet="Thien Chua yeu the gian" query="yêu" />,
    );
    expect(screen.getByText('yeu')).toHaveStyle({
      backgroundColor: tokens.color.highlight.light,
      color: tokens.color.text.light,
    });
  });
});
