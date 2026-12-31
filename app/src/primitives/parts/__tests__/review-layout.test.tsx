import { describe, expect, jest, test } from '@jest/globals';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { Button } from '@/primitives/button';
import { ChoiceChip } from '@/primitives/choice-chip';
import { RoundButton } from '@/primitives/round-button';
import { Stack } from '@/primitives/stack';
import { ThemeScope } from '@/theme/use-theme';
import { tokens } from '@/theme/tokens.generated';

jest.mock('react-native-reanimated', () => {
  const { View: RNView, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View: RNView, Text, createAnimatedComponent: (component: unknown) => component };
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
  const { View: RNView } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    LinearGradient: (props: Record<string, unknown>) =>
      React.createElement(RNView, { ...props, testID: 'linear-gradient' }),
  };
});

function flat(node: { props: { style?: unknown } }): ViewStyle {
  return (StyleSheet.flatten(node.props.style as StyleProp<ViewStyle>) ?? {}) as ViewStyle;
}

describe('review dark unavailable and Stack fixes', () => {
  test('disabled parts use the dark group background inside a dark scope', async () => {
    await render(
      <ThemeScope mode="dark">
        <Button label="Gui" disabled />
        <ChoiceChip label="Khoa" disabled />
        <RoundButton label="Dong" icon="chevron-left" disabled />
      </ThemeScope>,
    );
    const background = tokens.color.group.dark;
    expect(flat(screen.getByRole('button', { name: 'Gui' })).backgroundColor).toBe(background);
    expect(flat(screen.getByRole('radio', { name: 'Khoa' })).backgroundColor).toBe(background);
    expect(flat(screen.getByRole('button', { name: 'Dong' })).backgroundColor).toBe(background);
  });

  test('disabled parts keep the approved light unavailable background', async () => {
    await render(<Button label="Gui" disabled />);
    expect(flat(screen.getByRole('button', { name: 'Gui' })).backgroundColor).toBe(
      tokens.unavailable.background,
    );
  });

  test('Stack accepts spacing names for gap and axis padding', async () => {
    await render(
      <Stack gap="s16" pad="s8" padX="s16" padY="buttonHorizontal">
        <View testID="stack-child" />
      </Stack>,
    );
    const style = flat(screen.getByTestId('stack-child').parent ?? { props: {} });
    expect(style.gap).toBe(tokens.space.s16);
    expect(style.padding).toBe(tokens.space.s8);
    expect(style.paddingHorizontal).toBe(tokens.space.s16);
    expect(style.paddingVertical).toBe(tokens.padding.buttonHorizontal);
  });
});
