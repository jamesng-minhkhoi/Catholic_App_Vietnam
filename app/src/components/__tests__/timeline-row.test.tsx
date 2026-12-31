import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { AppText } from '@/primitives/app-text';
import { StyleSheet } from 'react-native';
import { TimelineRow } from '@/components/timeline-row';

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

jest.mock('expo-image', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Image: View };
});

describe('TimelineRow', () => {
  test('opens a day row', async () => {
    const onPress = jest.fn();
    await render(
      <TimelineRow weekday="T4" day={30} label="Thu tu 30" title="Trong tuan" subtitle="Ao le trang" onPress={onPress} chevron />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Thu tu 30' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Trong tuan')).toBeOnTheScreen();
  });

  test('keeps card children separate from the row press', async () => {
    const onPress = jest.fn();
    await render(
      <TimelineRow weekday="T6" day={1} label="Thu sau 1" onPress={onPress}>
        <AppText>Feast card</AppText>
      </TimelineRow>,
    );
    expect(screen.getByText('Feast card')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Thu sau 1' })).toBeNull();
  });
});

test('stretches the connector through a tall card', async () => {
  await render(
    <TimelineRow weekday="T4" day={30} label="T4">
      <AppText>{'Tall card\n'.repeat(12)}</AppText>
    </TimelineRow>
  );
  const rail = screen.getByText('T4').parent;
  const line = rail?.children.at(-1);
  if (!line || typeof line === 'string') throw new Error('Missing rail');
  expect(line).toHaveStyle({ flex: 1 });
  expect(StyleSheet.flatten(line.props.style).height).toBeUndefined();
  expect(rail?.parent).toHaveStyle({ alignItems: 'stretch' });
});
