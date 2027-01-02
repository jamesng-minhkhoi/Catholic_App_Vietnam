import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { MapCard } from '@/components/map-card';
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

jest.mock('expo-glass-effect', () => ({
  GlassView: (props: { children?: ReactNode }) => props.children,
  isGlassEffectAPIAvailable: () => false,
  isLiquidGlassAvailable: () => false,
}));

jest.mock('expo-blur', () => ({
  BlurView: (props: { children?: ReactNode }) => props.children,
}));

jest.mock('@/primitives/parts/use-reduced-transparency', () => ({
  useReducedTransparency: () => false,
}));

describe('MapCard', () => {
  test('shows name, address and time and fires onPress', async () => {
    const onPress = jest.fn();
    await render(
      <MapCard
        name="Nha tho Duc Ba"
        address="Quan 1"
        time="18:00"
        timeLabel="Le chieu"
        noTimeLabel="Khong co le"
        onPress={onPress}
      />,
    );
    expect(screen.getByText('Nha tho Duc Ba')).toBeOnTheScreen();
    expect(screen.getByText('Quan 1')).toBeOnTheScreen();
    expect(screen.getByText('18:00')).toBeOnTheScreen();
    expect(screen.getByText('18:00')).toHaveStyle({ color: tokens.color.textOnGlass.light });
    await fireEvent.press(screen.getByRole('button', { name: 'Nha tho Duc Ba, Quan 1, Le chieu, 18:00' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('marks the next Mass in red', async () => {
    await render(
      <MapCard name="Nha tho Duc Ba" address="Quan 1" time="17:30" soonest noTimeLabel="Khong co le" />,
    );
    expect(screen.getByText('17:30')).toHaveStyle({ color: tokens.color.red.light });
  });

  test('shows the unverified status with a compact visible address and full spoken facts', async () => {
    const spoken = 'Chợ Đũi (Huyện Sỹ), 1 Tôn Thất Tùng, phường Bến Thành, Thành phố Hồ Chí Minh, Chưa xác minh giờ lễ';
    await render(<MapCard name="Chợ Đũi" address="1 Tôn Thất Tùng" noTimeLabel="Chưa xác minh giờ lễ" spokenLabel={spoken} onPress={jest.fn()} />);
    expect(screen.getByText('Chưa xác minh giờ lễ')).toHaveStyle({ fontSize: tokens.type.label.size });
    expect(screen.queryByText('Thành phố Hồ Chí Minh')).toBeNull();
    expect(screen.getByRole('button', { name: spoken })).toBeOnTheScreen();
  });

  test('hides when not visible', async () => {
    await render(
      <MapCard name="Nha tho Duc Ba" address="Quan 1" visible={false} noTimeLabel="Khong co le" />,
    );
    expect(screen.queryByText('Nha tho Duc Ba')).toBeNull();
  });
});
