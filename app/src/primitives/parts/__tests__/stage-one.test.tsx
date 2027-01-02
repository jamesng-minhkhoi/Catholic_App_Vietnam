import { beforeEach, expect, jest, test } from '@jest/globals';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { AccessibilityInfo, PanResponder } from 'react-native';
import { withTiming } from 'react-native-reanimated';
import { useReducedMotionSafe } from '@/theme/motion';
import { tokens } from '@/theme/tokens.generated';
import { Button } from '../../button';
import { RadioMark } from '../../radio-mark';
import { SearchField } from '../../search-field';
import { Press } from '../../press';
import { ProgressBar } from '../../progress-bar';
import { Slider } from '../../slider';
import { snap } from '../slider-math';

let mockReduced = false;
jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    __esModule: true, default: { View, Text },
    Easing: { bezier: jest.fn(), inOut: jest.fn() },
    ReduceMotion: { Never: 'never', System: 'system' },
    FadeIn: { duration: () => ({ reduceMotion: jest.fn() }) },
    useReducedMotion: () => mockReduced,
    useAnimatedStyle: (read: () => object) => read(),
    useSharedValue: (value: unknown) => ({ get: () => value, set: jest.fn() }),
    withTiming: jest.fn((value: unknown) => value),
    withDelay: jest.fn(),
  };
});
jest.mock('expo-linear-gradient', () => ({ LinearGradient: () => null }));
jest.mock('../../icon', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Icon: ({ name, tone }: { name: string; tone: string }) => <View testID={name} accessibilityLabel={tone} /> };
});

beforeEach(() => {
  mockReduced = false;
  jest.clearAllMocks();
});

test('snap preserves the minimum and clamps the final step', () => {
  expect(snap(10, 0, 10, 4)).toBe(10);
  expect(snap(0.5, 0.5, 3.5, 1)).toBe(0.5);
  expect(snap(1.6, 0.5, 3.5, 1)).toBe(1.5);
});

test('slider touch maps the centre of the drawn thumb to its value', async () => {
  const onChange = jest.fn();
  const create = jest.spyOn(PanResponder, 'create');
  await render(<Slider value={25} min={0} max={100} step={1} label="Size" onChange={onChange} />);
  await fireEvent(screen.getByRole('adjustable'), 'layout', { nativeEvent: { layout: { width: 100 + tokens.size.sliderThumb[0] } } });
  const grant = create.mock.calls.at(-1)?.[0].onPanResponderGrant;
  create.mockRestore();
  grant?.({ nativeEvent: { locationX: 25 + tokens.size.sliderThumb[0] / 2 } } as Parameters<NonNullable<typeof grant>>[0], {} as Parameters<NonNullable<typeof grant>>[1]);
  expect(onChange).toHaveBeenCalledWith(25);
});

test('chosen radio has a white check and no grey border', async () => {
  await render(<RadioMark label="Option" checked />);
  expect(screen.getByRole('radio')).toHaveStyle({ borderWidth: 0 });
  expect(screen.getByTestId('check').props.accessibilityLabel).toBe('onRed');
  await screen.rerender(<RadioMark label="Option" />);
  expect(screen.getByRole('radio')).toHaveStyle({ borderWidth: tokens.size.timelineLine });
});

test('clear requires editing and only animates without reduced motion', async () => {
  const field = (editable: boolean) => (
    <SearchField editable={editable} value="abc" clearLabel="Clear" placeholder="Search" onChangeText={jest.fn()} />
  );
  await render(field(false));
  expect(screen.queryByLabelText('Clear')).toBeNull();
  await screen.rerender(field(true));
  await fireEvent.press(screen.getByLabelText('Clear'));
  expect(withTiming).toHaveBeenCalledWith(0, expect.objectContaining({ duration: 400 }), expect.any(Function));
  mockReduced = true;
  await screen.rerender(field(true));
  jest.mocked(withTiming).mockClear();
  await fireEvent.press(screen.getByLabelText('Clear'));
  expect(withTiming).not.toHaveBeenCalled();
});

test('busy label stays visible until spinner, then completed shows check', async () => {
  jest.useFakeTimers();
  try {
    await render(<Button busy label="Send" />);
    await act(() => { jest.advanceTimersByTime(299); });
    expect(screen.getByText('Send')).toBeVisible();
    await act(() => { jest.advanceTimersByTime(1); });
    expect(screen.getByText('Send')).not.toBeVisible();
    await screen.rerender(<Button completed label="Send" />);
    expect(screen.getByTestId('check')).toBeVisible();
  } finally {
    jest.useRealTimers();
  }
});

test('reduced press uses colour and clears it on release', async () => {
  mockReduced = true;
  await render(<Press label="Go" onPress={jest.fn()} />);
  const button = screen.getByRole('button');
  await fireEvent(button, 'pressIn');
  expect(button.parent).toHaveStyle({ backgroundColor: tokens.color.pressedRow.light });
  await fireEvent(button, 'pressOut');
  expect(button.parent).not.toHaveStyle({ backgroundColor: tokens.color.pressedRow.light });
  expect(withTiming).not.toHaveBeenCalled();
});

test('progress uses native preference and snaps without animation when reduce motion is enabled', async () => {
  await render(<ProgressBar value={55} label="Download" />);
  expect(withTiming).toHaveBeenCalledWith(55, expect.objectContaining({ duration: 400, reduceMotion: 'system' }));
  mockReduced = true;
  jest.mocked(withTiming).mockClear();
  await screen.rerender(<ProgressBar value={65} label="Download" />);
  expect(withTiming).not.toHaveBeenCalled();
  expect(screen.getByRole('progressbar', { name: 'Download' }).props.accessibilityValue.now).toBe(65);
});


test('live OS Reduce Motion changes update all controls using one native subscription', async () => {
  let changed!: (value: boolean) => void;
  const remove = jest.fn();
  const subscription = jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, callback) => {
    changed = callback as (value: boolean) => void;
    return { remove };
  });
  try {
    const a = await renderHook(useReducedMotionSafe);
    const b = await renderHook(useReducedMotionSafe);
    expect(subscription).toHaveBeenCalledTimes(1);
    expect(a.result.current).toBe(false);
    await act(() => changed(true));
    expect(a.result.current).toBe(true);
    expect(b.result.current).toBe(true);
    await act(() => changed(false));
    expect(a.result.current).toBe(false);
    await a.unmount(); await b.unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  } finally { subscription.mockRestore(); }
});
