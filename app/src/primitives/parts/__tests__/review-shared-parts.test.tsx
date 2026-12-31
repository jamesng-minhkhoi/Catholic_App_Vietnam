import { describe, expect, jest, test } from '@jest/globals';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Photo } from '@/primitives/photo';
import { Picture } from '@/primitives/parts/picture';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { tokens } from '@/theme/tokens.generated';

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
    useSharedValue: (value: unknown) => ({ value, get: () => value, set: jest.fn() }),
    withDelay: (_delay: number, value: unknown) => value,
    withRepeat: (value: unknown) => value,
    withSequence: (...values: unknown[]) => values,
    withTiming: (value: unknown) => value,
  };
});

jest.mock('expo-linear-gradient', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    LinearGradient: (props: Record<string, unknown>) =>
      React.createElement(View, { ...props, testID: 'linear-gradient' }),
  };
});

jest.mock('expo-image', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  const Image = (props: Record<string, unknown>) =>
    React.createElement(View, { ...props, testID: 'expo-image' });
  return { __esModule: true, Image, default: Image };
});

const fallback = {
  fallbackIcon: 'church' as const,
  fallbackSize: 'iconLarge' as const,
  fallbackTone: 'textQuiet' as const,
};

describe('review shared part extraction', () => {
  test('Picture shows its fallback without a source', async () => {
    await render(
      <Picture source={undefined} label="Anh" accessible frame={{}} {...fallback} />,
    );
    expect(screen.getByLabelText('Anh')).toBeOnTheScreen();
    expect(screen.queryByTestId('expo-image')).toBeNull();
  });

  test('Picture renders the shared image when a source exists', async () => {
    await render(<Picture source="photo.jpg" label="Anh" accessible frame={{}} {...fallback} />);
    expect(screen.getByTestId('expo-image')).toBeOnTheScreen();
    expect(screen.getByLabelText('Anh')).toBeOnTheScreen();
  });

  test('Photo uses the locked image reveal duration', async () => {
    await render(<Photo source="photo.jpg" label="Anh" />);
    expect(screen.getByTestId('expo-image').props.transition).toBe(tokens.motion.slowMs);
  });

  test('Photo retries a failed asset after switching away and back', async () => {
    await render(<Photo source={1} label="A" />);
    const frame = screen.getByRole('image', { name: 'A' });
    await fireEvent(screen.getByTestId('expo-image'), 'error');
    expect(screen.queryByTestId('expo-image')).toBeNull();
    expect(frame).toBeOnTheScreen();
    await screen.rerender(<Photo source={2} label="B" />);
    await screen.rerender(<Photo source={1} label="A" />);
    expect(screen.getByTestId('expo-image').props.source).toBe(1);
    expect(screen.getByRole('image', { name: 'A' })).toBe(frame);
  });

  test('a late error cannot restart a failed replacement image', async () => {
    await render(<Photo source="a.jpg" label="A" />);
    const lateError = screen.getByTestId('expo-image').props.onError;
    await screen.rerender(<Photo source="b.jpg" label="B" />);
    await fireEvent(screen.getByTestId('expo-image'), 'error');
    await act(() => lateError());
    expect(screen.queryByTestId('expo-image')).toBeNull();
    expect(screen.getByRole('image', { name: 'B' })).toBeOnTheScreen();
  });

  test('equivalent source objects keep the same image and its failure state', async () => {
    const photo = () => <Photo source={{ uri: 'a.jpg' }} label="A" />;
    await render(photo());
    const image = screen.getByTestId('expo-image');
    await screen.rerender(photo());
    expect(screen.getByTestId('expo-image')).toBe(image);
    await fireEvent(image, 'error');
    await screen.rerender(photo());
    expect(screen.queryByTestId('expo-image')).toBeNull();
  });

  test('only a pending photo pulses, without remounting the fading image', async () => {
    jest.useFakeTimers();
    try {
      await render(<Photo source="a.jpg" label="A" />);
      const lateDisplay = screen.getByTestId('expo-image').props.onDisplay;
      await screen.rerender(<Photo source="b.jpg" label="B" />);
      const image = screen.getByTestId('expo-image');
      await act(() => lateDisplay());
      expect(screen.getByRole('image').children).toHaveLength(1);
      await act(() => { jest.advanceTimersByTime(tokens.motion.spinnerDelayMs); });
      expect(screen.getByRole('image').children).toHaveLength(2);
      expect(screen.getByRole('image').children[0]).toHaveStyle(StyleSheet.absoluteFill);
      await fireEvent(image, 'display');
      expect(screen.getByRole('image').children).toHaveLength(1);
      expect(screen.getByTestId('expo-image')).toBe(image);
      expect(image.props.accessible).toBe(false);
    } finally {
      jest.useRealTimers();
    }
  });

  test('RaisedSurface passes press, radius and background through', async () => {
    const onPress = jest.fn();
    await render(
      <RaisedSurface
        pressableProps={{ accessible: true, accessibilityRole: 'button', accessibilityLabel: 'Tap', onPress }}
        pressableStyle={{ alignItems: 'center' }}
        radius={tokens.radius.group}
        backgroundColor={tokens.color.page.light}
        gradient={null}
        shadow={null}
        focusOutline={null}
        animated={null}
      />,
    );
    const button = screen.getByRole('button', { name: 'Tap' });
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
    const style = StyleSheet.flatten(button.props.style as StyleProp<ViewStyle>);
    expect(style?.backgroundColor).toBe(tokens.color.page.light);
    expect(style?.borderRadius).toBe(tokens.radius.group);
  });
});
