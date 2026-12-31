import { ThemeScope } from '@/theme/use-theme';
import { tokens } from '@/theme/tokens.generated';
import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { useLargeText } from '@/primitives/parts/use-large-text';
import { useColorScheme } from 'react-native';
import { TimelineRow } from '@/components/timeline-row';
import { DayCell } from '@/components/day-cell';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: jest.fn() }));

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

jest.mock('@/primitives/parts/use-large-text', () => ({ useLargeText: jest.fn(() => false) }));

describe('DayCell', () => {
  test('shows the day and sends a press', async () => {
    const onPress = jest.fn();
    await render(<DayCell day={30} label="Thu tu 30 thang 12" today greatFeast onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Thu tu 30 thang 12' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('30')).toBeOnTheScreen();
  });

  test('marks the chosen chapter cell', async () => {
    await render(<DayCell day={3} label="Chuong 3" chapter current />);
    const cell = screen.getByRole('button', { name: 'Chuong 3' });
    expect(cell.props.accessibilityState.selected).toBe(true);
    expect(screen.getByText('3')).toBeOnTheScreen();
  });
});

test('large calendar days reserve equal space for the feast mark', async () => {
  jest.mocked(useLargeText).mockReturnValue(true);
  for (const feast of [true, false]) {
    await render(<DayCell day={30} label="Day" greatFeast={feast} />);
    expect(screen.getByRole('button').parent).toHaveStyle({ width: tokens.size.chapterCell, height: tokens.size.chapterCell + tokens.gap.pairTight + tokens.size.feastDot });
  }
});

test.each(['light', 'dark'] as const)('only the agenda mark follows the %s phone', async mode => {
  const scheme = jest.mocked(useColorScheme).mockReturnValue(mode);
  try {
    await render(<ThemeScope mode="dark">
      <TimelineRow weekday="T4" day={30} label="Day" today title="Title" />
    </ThemeScope>);
    const day = screen.getByText('30');
    expect(day).toHaveStyle({ color: tokens.color.onRed[mode] });
    expect(day.parent).toHaveStyle({ backgroundColor: tokens.color.red[mode] });
    expect(screen.getByText('Title')).toHaveStyle({ color: tokens.color.text.dark });
  } finally {
    scheme.mockReset();
  }
});
