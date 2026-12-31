import { render, screen } from '@testing-library/react-native';
import { Dimensions, StyleSheet } from 'react-native';
import { jest, expect, test } from '@jest/globals';
import { Stack } from '@/primitives/stack';
import { AppText } from '@/primitives/app-text';
import { ScrollList } from '@/primitives/scroll-list';
import { tokens } from '@/theme/tokens.generated';
import { DayCell } from '@/components/day-cell';
import { ReadingText } from '@/components/reading-text';
import { FeastCard } from '@/components/feast-card';

jest.mock('expo-router', () => ({ useIsFocused: () => true }));

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    Easing: { bezier: () => (value: number) => value, inOut: () => (value: number) => value, ease: (value: number) => value },
    cancelAnimation: jest.fn(),
    useAnimatedStyle: (read: () => object) => read(),
    useReducedMotion: () => false,
    useSharedValue: (value: number) => ({ value, get: () => value, set: jest.fn() }),
    withDelay: (_delay: number, value: number) => value,
    withRepeat: (value: number) => value,
    withSequence: (value: number) => value,
    withTiming: (value: number) => value,
  };
});

jest.mock('expo-blur', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { BlurView: View };
});

jest.mock('expo-linear-gradient', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { LinearGradient: View };
});

jest.mock('@/primitives/parts/use-reduced-transparency', () => ({
  useReducedTransparency: () => false,
}));

jest.mock('expo-image', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Image: (props: object) => <View {...props} testID="header-image" /> };
});

test('today is red with white text, then a plain red number', async () => {
  await render(<DayCell day={30} label="Today" today chosen />);
  expect(screen.getByText('30').parent).toHaveStyle({ backgroundColor: tokens.color.red.light });
  await screen.rerender(<DayCell day={30} label="Today" today chosen={false} />);
  expect(screen.getByText('30')).toHaveStyle({ color: tokens.color.red.light });
});

test('timeline forces dark text palette on a light phone and leaves the card action to the row', async () => {
  await render(<ScrollList variant="timeline" data={['Day']} keyExtractor={String}
    renderItem={day => <Stack><AppText type="body">{day}</AppText><FeastCard label="Feast" title="Feast" /></Stack>} />);
  expect(screen.getByText('Day')).toHaveStyle({ color: tokens.color.text.dark });
  expect(screen.queryByRole('button')).toBeNull();
});

test('responsive stacks become intrinsic height columns at double text', async () => {
  const window = Dimensions.get('window');
  const dimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({ ...window, fontScale: 2 });
  try {
    await render(<Stack direction="row" fill stackAtLargeText><AppText type="body">Time</AppText></Stack>);
    const style = StyleSheet.flatten(screen.getByText('Time').parent?.props.style);
    expect(style.flexDirection).toBe('column');
    expect(style.flex).toBeUndefined();
  } finally {
    dimensions.mockRestore();
  }
});

test('short verses reserve a touch target each', async () => {
  await render(<ReadingText verses={[{ number: 1, text: 'One' }, { number: 2, text: 'Two' }]} onChoose={jest.fn()} />);
  expect(screen.getByRole('button', { name: 'One' }).parent?.parent)
    .toHaveStyle({ minHeight: tokens.size.touchMin * 2 });
});
