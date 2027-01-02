import { describe, expect, jest, test } from '@jest/globals';
import type { SharedValue } from 'react-native-reanimated';
import { tokens } from '@/theme/tokens.generated';
import { Press } from '@/primitives/press';
import { AppText } from '@/primitives/app-text';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { PhotoHeader } from '@/components/photo-header';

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

describe('PhotoHeader', () => {
  test('shows the hero words and spoken image label', async () => {
    await render(
      <PhotoHeader
        label="Anh nha thoi"
        title="Trong tuan Bat Nhat Giang Sinh"
        subtitle="Thu Tu, 30 thang 12"
        meta="Ao le trang"
        source="church.jpg"
        pulled
      />,
    );
    expect(screen.getByRole('image', { name: 'Anh nha thoi' })).toBeOnTheScreen();
    expect(screen.getByTestId('header-image', { includeHiddenElements: true }).props)
      .toMatchObject({ source: 'church.jpg', contentFit: 'cover' });
    expect(screen.getByLabelText('Anh nha thoi')).toBeOnTheScreen();
    expect(screen.getByText('Trong tuan Bat Nhat Giang Sinh')).toBeOnTheScreen();
    expect(screen.getByText('Thu Tu, 30 thang 12')).toBeOnTheScreen();
  });
});

test('allows child actions', async () => {
  const onPress = jest.fn();
  await render(
    <PhotoHeader label="Church">
      <Press label="Read" onPress={onPress} />
    </PhotoHeader>
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Read' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('pull grows the backdrop and upward scroll reveals a small title', async () => {
  const header = (y: number) => (
    <PhotoHeader label="Photo" title="Title" scrollOffset={{ get: () => y } as SharedValue<number>} />
  );
  const pull = -tokens.space.s32;
  await render(header(pull));
  expect(screen.getByLabelText('Photo')).toHaveStyle({ top: pull });
  await screen.rerender(header(tokens.edge.photoWordsHeight / 2));
  const titles = screen.getAllByText('Title', { includeHiddenElements: true });
  expect(titles[1].parent).toHaveStyle({ opacity: 0.5 });
});


test.each([false, true])('photo heading caps only display text, finder=%s', async finder => {
  await render(<PhotoHeader finder label="Kinh Thánh" title="Kinh Thánh"><AppText>Body content</AppText></PhotoHeader>);
  const title = screen.getByRole('header', { name: 'Kinh Thánh' });
  expect(title.props.allowFontScaling).toBe(true);
  expect(title.props.maxFontSizeMultiplier).toBe(2);
  expect(title.props.numberOfLines).toBeUndefined();
  expect(screen.getByText('Body content').props.maxFontSizeMultiplier).toBeUndefined();
});
