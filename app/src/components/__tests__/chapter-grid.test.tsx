import { tokens } from '@/theme/tokens.generated';
import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ChapterGrid } from '@/components/chapter-grid';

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

jest.mock('@/primitives/parts/use-large-text', () => ({ useLargeText: () => false }));

describe('ChapterGrid', () => {
  test('picks a chapter', async () => {
    const onChoose = jest.fn();
    await render(
      <ChapterGrid chapters={[1, 2, 3, 4, 5, 6]} current={2} onChoose={onChoose} labelFor={(n) => `Chuong ${n}`} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Chuong 6' }));
    expect(onChoose).toHaveBeenCalledWith(6);
    expect(screen.getByRole('button', { name: 'Chuong 2' })).toBeOnTheScreen();
  });
});

test('the last two chapters keep their columns', async () => {
  await render(<ChapterGrid chapters={[1, 2, 3, 4, 5, 6, 7]} onChoose={jest.fn()} labelFor={String} />);
  const row = screen.getByRole('button', { name: '6' }).parent?.parent;
  expect(row?.children).toHaveLength(5);
  expect(row?.children[4]).toHaveStyle({ width: tokens.size.chapterCell });
});
