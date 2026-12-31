import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { Dimensions, StyleSheet, useWindowDimensions } from 'react-native';
import { tokens } from '@/theme/tokens.generated';
import { FeastCard } from '@/components/feast-card';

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

jest.mock('expo-blur', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { BlurView: View };
});

jest.mock('expo-linear-gradient', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { LinearGradient: View };
});

jest.mock('expo-image', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Image: View };
});

jest.mock('@/primitives/parts/use-reduced-transparency', () => ({
  useReducedTransparency: () => false,
}));

describe('FeastCard', () => {
  test('shows the feast title and opens the day', async () => {
    const onPress = jest.fn();
    await render(
      <FeastCard title="Thanh Maria" subtitle="Le trong" source="feast.jpg" label="Thanh Maria, le trong" onPress={onPress} />,
    );
    expect(screen.getByText('Thanh Maria')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Thanh Maria, le trong' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: jest.fn(() => ({
  fontScale: 1,
})) }));

jest.mock('react-native-svg', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Svg: View, Path: View };
});

test.each([1, 2])('backs all the photo words at scale %i without a subtitle strip', async scale => {
  jest.mocked(useWindowDimensions).mockReturnValue({ ...Dimensions.get('window'), fontScale: scale });
  const subtitle = 'Lễ trọng, áo lễ hồng';
  await render(<FeastCard title="Title" label="Title" subtitle={subtitle} vestmentVariant="rose" />);
  const box = screen.getByText('Title').parent;
  const label = screen.getByText(subtitle);
  if (!box || !box.parent) throw new Error('Missing text box');
  for (const view of [box, label.parent?.parent]) expect(StyleSheet.flatten(view?.props.style).backgroundColor).toBeUndefined();
  expect(box.parent).toHaveStyle({ minHeight: tokens.size.feastCard });
  if (scale === 2) expect(box.parent.children[1]).toHaveStyle({ height: tokens.size.feastPictureLarge });
  const edge = box.children[0];
  if (!edge || typeof edge === 'string') throw new Error('Missing gradient');
  expect(edge).toHaveStyle(StyleSheet.absoluteFill);
  const [fade, scrim] = edge.children.filter(child => typeof child !== 'string').map(child => child.props);
  expect(StyleSheet.flatten(fade.style)).toMatchObject({ height: tokens.edge.feastCardFade, top: -tokens.edge.feastCardFade });
  expect(fade.locations).toEqual([0, 0.2, 0.42, 0.66, 0.86, 1]);
  expect(fade.colors.at(-1)).toBe(scrim.colors[0]);
  const alpha = (color: string) => Number(color.split(', ').at(-1)?.slice(0, -1));
  expect(fade.colors.map(alpha)).toEqual([0, 0.06, 0.2, 0.38, 0.52, 0.58]);
  expect(scrim.colors.map(alpha)).toEqual([0.58, 0.8]);
  expect(scrim.style).toEqual(StyleSheet.absoluteFill);
  for (const text of [screen.getByText('Title'), label]) {
    expect(text).toHaveStyle({ color: tokens.color.onPhoto.light });
  }
});

const garments = {
  white: ['vestmentWhite', 'vestmentBlack'],
  red: ['vestmentRed', 'vestmentWhite'],
  green: ['vestmentGreen', 'vestmentWhite'],
  purple: ['vestmentPurple', 'vestmentWhite'],
  rose: ['vestmentRose', 'vestmentBlack'],
  black: ['vestmentBlack', 'vestmentWhite'],
  unverified: [null, null],
} as const;

function isGarment(key: string): key is keyof typeof garments {
  return Object.hasOwn(garments, key);
}

test.each(Object.keys(garments))('draws the supplied %s garment on photos', async variant => {
  if (!isGarment(variant)) throw new Error(variant);
  const [fill, band] = garments[variant];
  const subtitle = variant === 'unverified' ? 'Chưa xác minh màu áo lễ' : 'Source label';
  await render(<FeastCard title="Title" label="Title" subtitle={subtitle} vestmentVariant={variant} />);
  const paths = garmentPaths(subtitle);
  expect(paths.at(-1)?.stroke).toBe(tokens.color.onPhoto.light);
  if (fill && band) {
    expect(paths).toHaveLength(3);
    expect(paths[0].fill).toBe(tokens.color[fill].light);
    expect(paths[1].stroke).toBe(tokens.color[band].light);
  } else {
    expect(paths).toHaveLength(1);
    expect(paths[0].strokeDasharray).toBeDefined();
  }
});

function garmentPaths(subtitle: string) {
  const icon = screen.getByText(subtitle).parent?.parent?.children[0];
  if (!icon || typeof icon === 'string') throw new Error('Missing garment');
  const svg = icon.children[0];
  if (!svg || typeof svg === 'string') throw new Error('Missing SVG');
  expect(svg.props.fill).toBe('none');
  return svg.children.filter(child => typeof child !== 'string').map(child => child.props);
}
