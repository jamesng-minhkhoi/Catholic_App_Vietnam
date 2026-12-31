import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ChurchCard } from '@/components/church-card';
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
    withDelay: (_delay: number, value: unknown) => value,
    withRepeat: (value: unknown) => value,
    withSequence: (...values: unknown[]) => values[values.length - 1],
    withTiming: (value: unknown) => value,
  };
});

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: { children?: ReactNode }) => props.children,
}));

describe('ChurchCard', () => {
  test('shows details and fires onPress', async () => {
    const onPress = jest.fn();
    await render(
      <ChurchCard
        name="Nha tho Duc Ba"
        address="Quan 1"
        time="18:00"
        timeLabel="Le chieu"
        noTimeLabel="Khong co le"
        distance="1,2 km"
        photoLabel="Anh nha tho"
        onPress={onPress}
      />,
    );
    expect(screen.getByText('Nha tho Duc Ba')).toBeOnTheScreen();
    expect(screen.getByText('Quan 1')).toBeOnTheScreen();
    expect(screen.getByText('1,2 km')).toBeOnTheScreen();
    expect(screen.getByText('18:00')).toHaveStyle({ color: tokens.color.text.light });
    const overlays = screen.container.queryAll((node) => {
      const style = node.props.style ? StyleSheet.flatten(node.props.style) : null;
      return style?.position === 'absolute' && style.right === tokens.space.s12 && style.bottom === tokens.space.s12;
    });
    expect(overlays).toHaveLength(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Nha tho Duc Ba, Quan 1, 1,2 km, Le chieu, 18:00' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('marks the next Mass in red', async () => {
    await render(
      <ChurchCard name="Nha tho Duc Ba" address="Quan 1" time="17:30" photoLabel="Anh nha tho" soonest />,
    );
    expect(screen.getByText('17:30')).toHaveStyle({ color: tokens.color.red.light });
  });

  test('shows the no-time label without a time', async () => {
    await render(
      <ChurchCard
        name="Nha tho Duc Ba"
        address="Quan 1"
        noTimeLabel="Khong co le"
        photoLabel="Anh nha tho"
      />,
    );
    expect(screen.getByText('Khong co le')).toBeOnTheScreen();
  });

  test('hides text while loading', async () => {
    await render(
      <ChurchCard name="Nha tho Duc Ba" address="Quan 1" photoLabel="Anh nha tho" loading />,
    );
    expect(screen.queryByText('Nha tho Duc Ba')).toBeNull();
    const skeleton = screen.container.queryAll((node) => {
      const style = node.props.style ? StyleSheet.flatten(node.props.style) : null;
      return style?.height === tokens.size.churchPhotoHeight;
    });
    expect(skeleton).toHaveLength(1);
  });
});
