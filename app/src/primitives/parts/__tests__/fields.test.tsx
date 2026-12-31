import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { FieldError } from '@/primitives/field-error';
import { LongTextField } from '@/primitives/long-text-field';
import { Slider } from '@/primitives/slider';
import { Switch } from '@/primitives/switch';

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

describe('fields and controls', () => {
  test('LongTextField edits text', async () => {
    const onChangeText = jest.fn();
    await render(<LongTextField value="ghi chu" onChangeText={onChangeText} label="Ghi chu" />);
    await fireEvent.changeText(screen.getByLabelText('Ghi chu'), 'ghi chu moi');
    expect(onChangeText).toHaveBeenCalledWith('ghi chu moi');
  });

  test('LongTextField shows its error message', async () => {
    await render(<LongTextField value="ghi chu" onChangeText={jest.fn()} label="Ghi chu" error="Bat buoc" />);
    expect(screen.getByText('Bat buoc')).toBeOnTheScreen();
  });

  test('FieldError stays hidden without a message', async () => {
    await render(<FieldError />);
    expect(screen.toJSON()).toBeNull();
  });

  test('Switch forwards value changes', async () => {
    const onValueChange = jest.fn();
    await render(<Switch value={false} onValueChange={onValueChange} label="Nhac kinh" />);
    await fireEvent(screen.getByRole('switch', { name: 'Nhac kinh' }), 'valueChange', true);
    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  test('Slider increments by one step', async () => {
    const onChange = jest.fn();
    await render(<Slider value={5} min={0} max={10} step={1} onChange={onChange} label="Co chu" valueLabel="5" />);
    await fireEvent(screen.getByRole('adjustable', { name: 'Co chu' }), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onChange).toHaveBeenCalledWith(6);
  });

  test('Slider decrements by one step', async () => {
    const onChange = jest.fn();
    await render(<Slider value={5} min={0} max={10} step={1} onChange={onChange} label="Co chu" valueLabel="5" />);
    await fireEvent(screen.getByRole('adjustable', { name: 'Co chu' }), 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(onChange).toHaveBeenCalledWith(4);
  });

  test('Slider ignores adjustments while disabled', async () => {
    const onChange = jest.fn();
    await render(<Slider value={5} min={0} max={10} step={1} onChange={onChange} label="Co chu" disabled />);
    await fireEvent(screen.getByRole('adjustable', { name: 'Co chu' }), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onChange).not.toHaveBeenCalled();
  });
});
