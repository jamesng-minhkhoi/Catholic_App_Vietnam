import { tokens } from '@/theme/tokens.generated';
import { describe, expect, jest, test } from '@jest/globals';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { StyleSheet } from 'react-native';
import { withTiming } from 'react-native-reanimated';
import { foldTarget, settleFold } from '@/primitives/parts/fold-motion';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { MonthGrid } from '@/components/month-grid';

jest.mock('react-native-gesture-handler/lib/module/RNGestureHandlerModule', () =>
  jest.requireActual('react-native-gesture-handler/lib/module/mocks/module'));

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    Easing: { bezier: () => (value: number) => value, inOut: () => (value: number) => value, ease: (value: number) => value },
    cancelAnimation: jest.fn(),
    useEvent: jest.fn(),
    useAnimatedStyle: (read: () => object) => read(),
    useReducedMotion: () => false,
    useSharedValue: (value: number) => ({ value, get: () => value, set: jest.fn() }),
    withDelay: (_delay: number, value: number) => value,
    withRepeat: (value: number) => value,
    withSequence: (value: number) => value,
    withTiming: jest.fn((value: number) => value),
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
    const onChooseDay = jest.fn();
    await render(
      <MonthGrid
        monthLabel="Thang 12"
        yearLabel="2026"
        weekdays={['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']}
        weeks={[[day(1), null, null, null, null, null, null], [day(8), null, null, null, null, null, null]]}
        onChooseDay={onChooseDay}
        previousLabel="Thang truoc"
        nextLabel="Thang sau"
        folded
        foldLabel="Mo ca thang"
        onToggleFold={onToggleFold}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Ngay 8' })).toBeNull();
    const hidden = screen.getByLabelText('Ngay 8', { includeHiddenElements: true });
    await fireEvent.press(hidden);
    expect(onChooseDay).not.toHaveBeenCalled();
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

test('folds past halfway or on a directional fling and cancels to the origin', () => {
  expect(foldTarget(false, 0.5, -500, true)).toBe(false);
  expect(foldTarget(true, 0.5, 500, true)).toBe(true);
  expect(foldTarget(false, 0.51, 0, true)).toBe(true);
  expect(foldTarget(true, 0.49, 0, true)).toBe(false);
  expect(foldTarget(false, 0.1, -501, true)).toBe(true);
  expect(foldTarget(true, 0.9, 501, true)).toBe(false);
  expect(foldTarget(true, 0, 600, false)).toBe(true);
  expect(foldTarget(false, 1, -600, false)).toBe(false);
});

test('reduced motion snaps without timing', () => {
  jest.mocked(withTiming).mockClear();
  expect(settleFold(true, true)).toBe(1);
  expect(settleFold(false, true)).toBe(0);
  expect(withTiming).not.toHaveBeenCalled();
  settleFold(true, false);
  expect(withTiming).toHaveBeenCalledWith(1, expect.objectContaining({ duration: 300 }), undefined);
});

jest.mock('@/primitives/parts/use-large-text', () => ({ useLargeText: jest.fn(() => false) }));

test.each([true, false])('clips to the kept week before layout, large %s', async large => {
  jest.mocked(useLargeText).mockReturnValue(large);
  const height = large ? tokens.size.chapterCell + tokens.gap.pairTight + tokens.size.feastDot : tokens.size.dayCellHeight;
  const grid = (count: number, folded: boolean) => (
    <MonthGrid monthLabel="Dec" yearLabel="2026" weekdays={['W']} folded={folded}
      weeks={Array.from({ length: count }, (_, i) => [i === count - 1
        ? { key: '30', day: 30, label: 'Today', today: true, greatFeast: true } : null])}
      onChooseDay={jest.fn()} previousLabel="Previous" nextLabel="Next" />
  );
  for (const folded of [true, false]) {
    await render(grid(5, folded));
    for (const count of [5, 4, 6]) {
      await screen.rerender(grid(count, folded));
      let rows = screen.getByLabelText('Today').parent;
      while (rows && StyleSheet.flatten(rows.props.style)?.flexShrink !== 0) rows = rows.parent;
      const travel = (count - 1) * (height + tokens.space.s4);
      expect(rows?.parent).toHaveStyle({ height: folded ? height : height + travel });
      expect(rows).toHaveStyle({ transform: [{ translateY: folded ? -travel : -0 }] });
    }
    await screen.unmount();
  }
});
