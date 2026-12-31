import { expect, jest, test } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { SearchField } from '@/primitives/search-field';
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

test('the search field has its own surface in dark mode', async () => {
  await render(
    <ThemeScope mode="dark">
      <SearchField value="" onChangeText={() => undefined} placeholder="Tim" clearLabel="Xoa" />
    </ThemeScope>,
  );
  const field = screen.getByPlaceholderText('Tim').parent;
  expect(StyleSheet.flatten(field?.props.style).backgroundColor).toBe(tokens.color.searchFieldBg.dark);
});
