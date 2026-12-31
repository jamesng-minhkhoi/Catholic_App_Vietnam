import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { TextSizeStepper } from '@/components/text-size-stepper';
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

describe('TextSizeStepper', () => {
  test('fires smaller and larger actions', async () => {
    const onSmaller = jest.fn();
    const onLarger = jest.fn();
    await render(
      <TextSizeStepper
        glyph="A"
        smallerLabel="Nho hon"
        largerLabel="Lon hon"
        onSmaller={onSmaller}
        onLarger={onLarger}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Nho hon' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Lon hon' }));
    expect(onSmaller).toHaveBeenCalledTimes(1);
    expect(onLarger).toHaveBeenCalledTimes(1);
  });

  test('blocks the disabled half', async () => {
    const onLarger = jest.fn();
    await render(
      <TextSizeStepper
        glyph="A"
        smallerLabel="Nho hon"
        largerLabel="Lon hon"
        onSmaller={jest.fn()}
        onLarger={onLarger}
        largerDisabled
        variant="dark"
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Lon hon', disabled: true }));
    expect(onLarger).not.toHaveBeenCalled();
    expect(screen.getAllByText('A')[0]).toHaveStyle({ color: tokens.color.text.dark });
    const darkPills = screen.container.queryAll((node) => {
      const style = node.props.style ? StyleSheet.flatten(node.props.style) : null;
      return style?.backgroundColor === tokens.color.glassStepperDark.dark;
    });
    expect(darkPills).toHaveLength(1);
  });

  test('uses the light glass pill by default', async () => {
    await render(
      <TextSizeStepper
        glyph="A"
        smallerLabel="Nho hon"
        largerLabel="Lon hon"
        onSmaller={jest.fn()}
        onLarger={jest.fn()}
      />,
    );
    expect(screen.getAllByText('A')[0]).toHaveStyle({ color: tokens.color.text.light });
    const lightPills = screen.container.queryAll((node) => {
      const style = node.props.style ? StyleSheet.flatten(node.props.style) : null;
      return style?.backgroundColor === tokens.color.glassControlLight.light;
    });
    expect(lightPills).toHaveLength(1);
  });
});
