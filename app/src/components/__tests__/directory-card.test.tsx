import { describe, expect, jest, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { DirectoryCard } from '@/primitives/parts/directory-card';

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  return {
    __esModule: true, default: Animated, ...Animated,
    Easing: { bezier: () => (v: number) => v, inOut: () => (v: number) => v },
    cancelAnimation: jest.fn(), useAnimatedStyle: () => ({}), useReducedMotion: () => false,
    useSharedValue: (v: unknown) => ({ value: v, get: () => v, set: jest.fn() }),
    withTiming: (v: unknown) => v,
  };
});

jest.mock('expo-image', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Image: View };
});

describe('DirectoryCard', () => {
  test('speaks full address, distance if present, and status while keeping short display line', async () => {
    await render(
      <DirectoryCard
        church={{
          id: 'duc-ba',
          name: 'Đức Bà (Chánh Tòa)',
          displayName: 'Đức Bà',
          address: '1 Công xã Paris, phường Sài Gòn, Thành phố Hồ Chí Minh',
          displayAddress: 'Phường Sài Gòn, 470\u00A0m',
          distanceLabel: '470\u00A0m',
          status: 'Lễ kế tiếp 17:30',
          statusRed: true,
        }}
        onChoose={jest.fn()}
      />,
    );
    expect(screen.getByText('Phường Sài Gòn, 470\u00A0m')).toBeOnTheScreen();
    expect(
      screen.getByRole('button', {
        name: 'Đức Bà (Chánh Tòa), 1 Công xã Paris, phường Sài Gòn, Thành phố Hồ Chí Minh, 470\u00A0m, Lễ kế tiếp 17:30',
      }),
    ).toBeOnTheScreen();
  });

  test('renders home label under the arch above the name and speaks it once (W4)', async () => {
    await render(
      <DirectoryCard
        church={{
          id: 'tan-dinh',
          name: 'Tân Định',
          address: '289 Hai Bà Trưng',
          status: 'Chưa xác minh giờ lễ',
          homeLabel: 'Nhà thờ của tôi',
        }}
        onChoose={jest.fn()}
      />,
    );
    const label = screen.getByText('Nhà thờ của tôi', { includeHiddenElements: true });
    const name = screen.getByText('Tân Định', { includeHiddenElements: true });
    expect(label.parent).toBe(name.parent);
    const button = screen.getByRole('button', {
      name: 'Nhà thờ của tôi, Tân Định, 289 Hai Bà Trưng, Chưa xác minh giờ lễ',
    });
    expect(button).toBeOnTheScreen();
  });

  test('hides home label visually when showHomeLabel is false while still speaking it once (W3)', async () => {
    await render(
      <DirectoryCard
        church={{
          id: 'tan-dinh',
          name: 'Tân Định',
          address: '289 Hai Bà Trưng',
          status: 'Chưa xác minh giờ lễ',
          homeLabel: 'Nhà thờ của tôi',
          showHomeLabel: false,
        }}
        onChoose={jest.fn()}
      />,
    );
    expect(screen.queryByText('Nhà thờ của tôi', { includeHiddenElements: true })).toBeNull();
    expect(
      screen.getByRole('button', {
        name: 'Nhà thờ của tôi, Tân Định, 289 Hai Bà Trưng, Chưa xác minh giờ lễ',
      }),
    ).toBeOnTheScreen();
  });
});
