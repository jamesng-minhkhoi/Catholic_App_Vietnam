import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { Row } from '@/components/row';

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

describe('Row', () => {
  test('link row shows value and fires onPress', async () => {
    const onPress = jest.fn();
    await render(<Row label="Am thanh" detail="Nhac nen" value="80%" onPress={onPress} />);
    expect(screen.getByText('Am thanh')).toBeOnTheScreen();
    expect(screen.getByText('80%')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Am thanh, 80%, Nhac nen' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('value row is a single readable line', async () => {
    await render(<Row variant="value" label="Am thanh" value="80%" />);
    expect(screen.getByLabelText('Am thanh, 80%')).toBeOnTheScreen();
  });

  test('switch row toggles', async () => {
    const onSwitchChange = jest.fn();
    await render(
      <Row
        variant="switch"
        label="Thong bao"
        switchValue={false}
        onSwitchChange={onSwitchChange}
      />,
    );
    const switches = screen.getAllByRole('switch', { name: 'Thong bao' });
    expect(switches).toHaveLength(1);
    await fireEvent.press(switches[0]);
    expect(onSwitchChange).toHaveBeenCalledWith(true);
  });

  test('choice and language rows expose their state', async () => {
    const onPress = jest.fn();
    await render(<Row variant="choice" label="Tieng Viet" chosen onPress={onPress} />);
    expect(screen.getByRole('radio', { name: 'Tieng Viet', checked: true })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: 'Tieng Viet' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('language row shows the flag beside the value at the right', async () => {
    const onPress = jest.fn();
    await render(
      <Row variant="language" label="Tieng Anh" value="English" flag="EN" onPress={onPress} />,
    );
    expect(screen.getByText('EN')).toBeOnTheScreen();
    expect(screen.getByText('English')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Tieng Anh, English' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
