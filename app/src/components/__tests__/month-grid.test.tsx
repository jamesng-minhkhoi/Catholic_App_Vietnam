import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { MonthGrid } from '@/components/month-grid';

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

describe('MonthGrid', () => {
  const day = (n: number) => ({ key: String(n), day: n, label: `Ngay ${n}`, chosen: n === 1 });

  test('picks a day and switches month', async () => {
    const onChooseDay = jest.fn();
    const onNext = jest.fn();
    await render(
      <MonthGrid
        monthLabel="Thang 12"
        yearLabel="2026"
        weekdays={['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']}
        weeks={[[day(1), null, null, null, null, null, null]]}
        onChooseDay={onChooseDay}
        previousLabel="Thang truoc"
        nextLabel="Thang sau"
        onNext={onNext}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Ngay 1' }));
    expect(onChooseDay).toHaveBeenCalledWith('1');
    await fireEvent.press(screen.getByRole('button', { name: 'Thang sau' }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  test('folds to one week and toggles the handle', async () => {
    const onToggleFold = jest.fn();
    await render(
      <MonthGrid
        monthLabel="Thang 12"
        yearLabel="2026"
        weekdays={['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']}
        weeks={[[day(1), null, null, null, null, null, null], [day(8), null, null, null, null, null, null]]}
        onChooseDay={jest.fn()}
        previousLabel="Thang truoc"
        nextLabel="Thang sau"
        folded
        foldLabel="Mo ca thang"
        onToggleFold={onToggleFold}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Ngay 8' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Mo ca thang' }));
    expect(onToggleFold).toHaveBeenCalledTimes(1);
  });

  test('folded, it keeps the week that holds today', async () => {
    const day = (number: number, today = false) => ({ key: String(number), day: number, label: `Ngay ${number}`, today });
    await render(
      <MonthGrid monthLabel="Thang 12" yearLabel="2026" weekdays={['T2']} weeks={[[day(1)], [day(30, true)]]}
        onChooseDay={() => undefined} previousLabel="Truoc" nextLabel="Sau" folded />,
    );
    expect(screen.getByLabelText('Ngay 30')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Ngay 1')).toBeNull();
  });
});
