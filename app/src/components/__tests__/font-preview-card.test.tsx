import { describe, expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react-native';

import { FontPreviewCard } from '@/components/font-preview-card';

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

describe('FontPreviewCard', () => {
  test('shows the sample and a labelled slider', async () => {
    await render(
      <FontPreviewCard
        sample="Phuc cho ai co long trong sach"
        smallGlyph="A"
        largeGlyph="A"
        sliderLabel="Co chu"
        value={18}
        min={14}
        max={28}
        step={1}
        onChange={jest.fn()}
      />,
    );
    expect(screen.getByText('Phuc cho ai co long trong sach')).toBeOnTheScreen();
    expect(screen.getByRole('adjustable', { name: 'Co chu' })).toBeOnTheScreen();
  });
});
