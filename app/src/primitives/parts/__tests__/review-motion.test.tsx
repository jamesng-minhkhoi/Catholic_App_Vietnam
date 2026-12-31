import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '@/primitives/button';
import { FieldError } from '@/primitives/field-error';
import { focusRingStyle } from '@/primitives/parts/focus';
import { Skeleton, SKELETON_PULSE_MIN_OPACITY } from '@/primitives/skeleton';
import { tokens } from '@/theme/tokens.generated';

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  const records = {
    sharedInit: [] as unknown[],
    timings: [] as { value: unknown; duration: unknown }[],
    reduced: false,
  };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    __records: records,
    Easing: { bezier: () => (value: number) => value, inOut: () => (value: number) => value, ease: (value: number) => value },
    cancelAnimation: jest.fn(),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => records.reduced,
    useSharedValue: (value: unknown) => {
      records.sharedInit.push(value);
      return { value, get: () => value, set: jest.fn() };
    },
    withDelay: (_delay: number, value: unknown) => value,
    withRepeat: jest.fn((value: unknown) => value),
    withSequence: (...values: unknown[]) => values,
    withTiming: (value: unknown, config: { duration?: number }) => {
      records.timings.push({ value, duration: config.duration });
      return value;
    },
  };
});

const reanimated = jest.requireMock('react-native-reanimated') as {
  __records: { sharedInit: unknown[]; timings: { value: unknown; duration: unknown }[]; reduced: boolean };
  withRepeat: ReturnType<typeof jest.fn>;
};

function shadowStyle(node: ReturnType<typeof screen.getByRole>): ViewStyle | undefined {
  let current: ReturnType<typeof screen.getByRole> | null = node;
  while (current) {
    const style = StyleSheet.flatten(current.props.style as StyleProp<ViewStyle>);
    if (style?.boxShadow !== undefined) return style;
    current = current.parent;
  }
  return undefined;
}

beforeEach(() => {
  reanimated.__records.sharedInit.length = 0;
  reanimated.__records.timings.length = 0;
  reanimated.__records.reduced = false;
  reanimated.withRepeat.mockClear();
});

describe('review motion fixes', () => {
  test('tappable rest scale starts at one', async () => {
    await render(<Button label="Doc bai" />);
    expect(reanimated.__records.sharedInit).toEqual([1]);
  });

  test('focus ring uses an outline and leaves the raised shadow', async () => {
    expect(focusRingStyle(false, false)).toBeNull();
    expect(focusRingStyle(true, false)).toEqual({
      outlineWidth: tokens.focusRing.width,
      outlineOffset: tokens.focusRing.offset,
      outlineColor: tokens.focusRing.light,
      outlineStyle: 'solid',
    });
    expect(focusRingStyle(true, true)).toEqual({
      outlineWidth: tokens.focusRing.width,
      outlineOffset: tokens.focusRing.offset,
      outlineColor: tokens.focusRing.dark,
      outlineStyle: 'solid',
    });

    await render(<Button label="Doc bai" />);
    const button = screen.getByRole('button', { name: 'Doc bai' });
    await fireEvent(button, 'focus');
    const style = shadowStyle(button);
    expect(style?.boxShadow).toBeDefined();
    expect(style?.outlineWidth).toBe(tokens.focusRing.width);
    expect(style?.outlineOffset).toBe(tokens.focusRing.offset);
  });

  test('error shake divides its total time across five legs', async () => {
    await render(<FieldError message="Bat buoc" />);
    const durations = reanimated.__records.timings.map((call) => call.duration);
    expect(durations).toHaveLength(5);
    expect(durations.every((duration) => duration === tokens.motion.errorShakeMs / 5)).toBe(true);
  });

  test('skeleton pulses once to the named minimum opacity and returns to rest', async () => {
    expect(SKELETON_PULSE_MIN_OPACITY).toBe(0.4);
    await render(<Skeleton active />);
    const pulse = reanimated.__records.timings.find((call) => call.value === SKELETON_PULSE_MIN_OPACITY);
    expect(pulse?.duration).toBe(tokens.motion.slowMs);
    expect(reanimated.__records.timings).toEqual([
      { value: SKELETON_PULSE_MIN_OPACITY, duration: tokens.motion.slowMs },
      { value: 1, duration: tokens.motion.slowMs },
    ]);
    expect(reanimated.withRepeat).not.toHaveBeenCalled();
  });

  test('reduced motion keeps the skeleton still', async () => {
    reanimated.__records.reduced = true;
    await render(<Skeleton active />);
    expect(reanimated.__records.timings).toEqual([]);
    expect(reanimated.withRepeat).not.toHaveBeenCalled();
  });
});
