import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { VerseActions } from '@/components/verse-actions';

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

jest.mock('expo-glass-effect', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    GlassView: View,
    isGlassEffectAPIAvailable: () => false,
    isLiquidGlassAvailable: () => false,
  };
});

jest.mock('@/primitives/parts/use-reduced-transparency', () => ({
  useReducedTransparency: () => false,
}));

describe('VerseActions', () => {
  test('hides the sheet when not visible', async () => {
    await render(
      <VerseActions
        reference="Ga 3,16"
        hint="Chon hanh dong"
        closeLabel="Dong"
        copyLabel="Chep"
        shareLabel="Chia se"
        saveLabel="Luu"
        noteLabel="Ghi chu"
        highlightLabel="Danh dau"
        onClose={jest.fn()}
        visible={false}
      />,
    );
    expect(screen.toJSON()).toBeNull();
  });

  test('closes and sends a verse action', async () => {
    const onClose = jest.fn();
    const onCopy = jest.fn();
    await render(
      <VerseActions
        reference="Ga 3,16"
        hint="Chon hanh dong"
        closeLabel="Dong"
        copyLabel="Chep"
        shareLabel="Chia se"
        saveLabel="Luu"
        noteLabel="Ghi chu"
        highlightLabel="Danh dau"
        onClose={onClose}
        onCopy={onCopy}
        saved
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Dong' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Chep' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Luu' }).props.accessibilityState.selected).toBe(true);
    expect(screen.getByText('Ga 3,16')).toBeOnTheScreen();
  });
});
