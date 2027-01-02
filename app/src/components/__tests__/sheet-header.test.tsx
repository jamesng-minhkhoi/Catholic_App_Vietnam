import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { SheetHeader } from '@/components/sheet-header';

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

describe('SheetHeader', () => {
  test('closes and commits', async () => {
    const onClose = jest.fn();
    const onCommit = jest.fn();
    await render(
      <SheetHeader
        title="Chon ngay"
        closeLabel="Dong"
        onClose={onClose}
        commitLabel="Xong"
        onCommit={onCommit}
      />,
    );
    expect(screen.getByText('Chon ngay')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Dong' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Xong' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledTimes(1);
  });

  test('caps only the opt-in display title at 200 percent', async () => {
    await render(<SheetHeader capDisplayTitle title="Lần viếng Tân Định" closeLabel="Đóng" commitLabel="Xong" />);
    expect(screen.getByText('Lần viếng Tân Định').props.maxFontSizeMultiplier).toBe(2);
    expect(screen.getByText('Xong').props.maxFontSizeMultiplier).toBeUndefined();
  });

  test('omits the commit button without a label', async () => {
    await render(<SheetHeader title="Chon ngay" closeLabel="Dong" variant="glass" />);
    expect(screen.queryByRole('button', { name: 'Xong' })).toBeNull();
  });
});
