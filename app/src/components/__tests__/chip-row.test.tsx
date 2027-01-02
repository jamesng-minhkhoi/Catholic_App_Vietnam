import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ChipRow } from '@/components/chip-row';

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

describe('ChipRow', () => {
  test('chooses a chip and blocks a disabled one', async () => {
    const onChoose = jest.fn();
    await render(
      <ChipRow
        items={[{ key: 'new', label: 'Tan Uoc', count: '27' }, { key: 'old', label: 'Cuu Uoc' }]}
        selectedKey="new"
        disabledKey="old"
        onChoose={onChoose}
        fade
      />,
    );
    expect(screen.getByRole('radio', { name: 'Tan Uoc, 27' }).props.accessibilityState.checked).toBe(true);
    await fireEvent.press(screen.getByRole('radio', { name: 'Cuu Uoc' }));
    expect(onChoose).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('radio', { name: 'Tan Uoc, 27' }));
    expect(onChoose).toHaveBeenCalledWith('new');
  });

  test('renders removable filter chips as buttons with spoken remove label', async () => {
    const onChoose = jest.fn();
    await render(
      <ChipRow
        items={[
          { key: 'place', label: 'TP. HCM', spokenLabel: 'Bỏ lọc TP. Hồ Chí Minh', removable: true },
          { key: 'day', label: 'Chúa Nhật', spokenLabel: 'Bỏ lọc Chúa Nhật', removable: true },
        ]}
        onChoose={onChoose}
        fade
      />,
    );
    const chip = screen.getByRole('button', { name: 'Bỏ lọc TP. Hồ Chí Minh' });
    expect(chip.props.accessibilityState?.checked).toBeUndefined();
    await fireEvent.press(chip);
    expect(onChoose).toHaveBeenCalledWith('place');
  });
});
