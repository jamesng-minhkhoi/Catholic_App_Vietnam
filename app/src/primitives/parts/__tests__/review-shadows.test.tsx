import { describe, expect, jest, test } from '@jest/globals';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { Button } from '@/primitives/button';
import { ChoiceChip } from '@/primitives/choice-chip';
import { RoundButton } from '@/primitives/round-button';
import { tokens } from '@/theme/tokens.generated';
import { ThemeScope } from '@/theme/use-theme';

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

function shadowStyle(node: ReturnType<typeof screen.getByRole>): ViewStyle | undefined {
  let current: ReturnType<typeof screen.getByRole> | null = node;
  while (current) {
    const style = StyleSheet.flatten(current.props.style as StyleProp<ViewStyle>);
    if (style?.boxShadow !== undefined) return style;
    current = current.parent;
  }
  return undefined;
}

describe('main button fill', () => {
  test('is the solid light red in dark mode, under near-black words', async () => {
    await render(<ThemeScope mode="dark"><Button label="Gui" /></ThemeScope>);
    const { dark } = tokens.color.red;
    expect(screen.getByTestId('linear-gradient', { includeHiddenElements: true }).props.colors).toEqual([dark, dark]);
    expect(StyleSheet.flatten(screen.getByText('Gui').props.style).color).toBe(tokens.color.onRed.dark);
  });

  test('keeps the approved two-step red in light mode', async () => {
    await render(<ThemeScope mode="light"><Button label="Gui" /></ThemeScope>);
    expect(screen.getByTestId('linear-gradient', { includeHiddenElements: true }).props.colors).toEqual(tokens.gradient.buttonMain.colors);
  });
});

describe('review shadow and photo fixes', () => {
  test('Button shadow wrapper carries its radius', async () => {
    await render(<Button label="Gui" />);
    const style = shadowStyle(screen.getByRole('button', { name: 'Gui' }));
    expect(style?.boxShadow).toBeDefined();
    expect(style?.borderRadius).toBeGreaterThan(0);
    expect(style?.overflow).toBe('visible');
  });

  test('ChoiceChip shadow wrapper carries its radius', async () => {
    await render(<ChoiceChip label="Tan Uoc" selected />);
    const style = shadowStyle(screen.getByRole('radio', { name: 'Tan Uoc' }));
    expect(style?.boxShadow).toBeDefined();
    expect(style?.borderRadius).toBeGreaterThan(0);
    expect(style?.overflow).toBe('visible');
  });

  test('RoundButton shadow wrapper carries its radius', async () => {
    await render(<RoundButton label="Quay lai" icon="chevron-left" />);
    const style = shadowStyle(screen.getByRole('button', { name: 'Quay lai' }));
    expect(style?.boxShadow).toBeDefined();
    expect(style?.borderRadius).toBeGreaterThan(0);
    expect(style?.overflow).toBe('visible');
  });

  test('RoundButton onPhoto uses the raised second gradient and shadow', async () => {
    await render(<RoundButton label="Quay lai" icon="chevron-left" variant="onPhoto" />);
    const button = screen.getByRole('button', { name: 'Quay lai' });
    const gradient = screen.getByTestId('linear-gradient');
    expect(gradient.props.colors).toEqual(tokens.gradient.buttonSecond.colors);
    expect(shadowStyle(button)?.boxShadow).toBeDefined();
    const style = StyleSheet.flatten(button.props.style as StyleProp<ViewStyle>);
    expect(style?.backgroundColor).toBeUndefined();
  });
});
