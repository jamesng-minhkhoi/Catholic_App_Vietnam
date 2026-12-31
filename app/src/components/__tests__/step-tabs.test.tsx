import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { withTiming } from 'react-native-reanimated';
import { StepTabs } from '@/components/step-tabs';
import { tokens } from '@/theme/tokens.generated';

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
    withTiming: jest.fn((value: unknown) => value),
  };
});

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: { children?: ReactNode }) => props.children,
}));

const tabs = [
  { key: 'one', label: 'Tab mot' },
  { key: 'two', label: 'Tab hai' },
];

describe('StepTabs', () => {
  test('marks the active tab and selects another', async () => {
    const onSelect = jest.fn();
    await render(<StepTabs tabs={tabs} activeKey="one" onSelect={onSelect} />);
    expect(screen.getByRole('tab', { name: 'Tab mot', selected: true })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('tab', { name: 'Tab hai' }));
    expect(onSelect).toHaveBeenCalledWith('two');
  });

  test('uses dark tab colours on a light app', async () => {
    await render(<StepTabs tabs={tabs} activeKey="one" />);
    expect(screen.getByText('Tab mot')).toHaveStyle({ color: tokens.color.text.dark });
    expect(screen.getByText('Tab hai')).toHaveStyle({ color: tokens.color.textQuiet.dark });
  });
});

test('moves the underline to the measured second tab in 250 ms', async () => {
  await render(<StepTabs tabs={tabs} activeKey="one" />);
  const width = tokens.size.touchMin;
  for (const [index, tab] of tabs.entries()) {
    const outer = screen.getByRole('tab', { name: tab.label }).parent;
    if (!outer) throw Error('Missing tab frame');
    await fireEvent(outer, 'layout', { nativeEvent: { layout: { x: index * width, width } } });
  }
  await screen.rerender(<StepTabs tabs={tabs} activeKey="two" />);
  expect(withTiming).toHaveBeenLastCalledWith({ x: width, width }, expect.objectContaining({ duration: 250 }));
});
