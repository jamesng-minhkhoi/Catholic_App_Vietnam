import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { TopBar } from '@/components/top-bar';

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

jest.mock('@/primitives/parts/use-reduced-transparency', () => ({
  useReducedTransparency: () => false,
}));

describe('TopBar', () => {
  test('goes back and sends an action', async () => {
    const onBack = jest.fn();
    const onAction = jest.fn();
    await render(
      <TopBar
        backLabel="Quay lai"
        onBack={onBack}
        actions={[{ key: 'save', icon: 'bookmark', label: 'Luu', onPress: onAction }]}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Quay lai' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Luu' }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  test('shows the centered title once scrolled', async () => {
    await render(<TopBar backLabel="Quay lai" title="Kinh Sang" scrolled />);
    expect(screen.getByText('Kinh Sang')).toBeOnTheScreen();
  });
});
