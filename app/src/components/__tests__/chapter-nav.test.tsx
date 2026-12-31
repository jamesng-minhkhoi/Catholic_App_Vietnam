import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ChapterNav } from '@/components/chapter-nav';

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

describe('ChapterNav', () => {
  test('moves to the next chapter', async () => {
    const onNext = jest.fn();
    await render(<ChapterNav title="Chuong 2" previousLabel="Truoc" nextLabel="Sau" onNext={onNext} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Sau' }));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Chuong 2')).toBeOnTheScreen();
  });

  test('disables the previous control at the first chapter', async () => {
    await render(<ChapterNav title="Chuong 1" previousLabel="Truoc" nextLabel="Sau" atFirst />);
    expect(screen.getByRole('button', { name: 'Truoc' }).props.accessibilityState.disabled).toBe(true);
  });
});
