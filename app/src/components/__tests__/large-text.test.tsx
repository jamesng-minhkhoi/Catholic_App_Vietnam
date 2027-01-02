import { expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '@/primitives/button';
import { MapCard } from '@/components/map-card';
import { tokens } from '@/theme/tokens.generated';

import { Row } from '@/components/row';
import { HourRow } from '@/components/hour-row';
import { ChurchCard } from '@/components/church-card';
import { ResultRow } from '@/components/result-row';
import { TimelineRow } from '@/components/timeline-row';
import { MonthGrid } from '@/components/month-grid';
import { ChapterGrid } from '@/components/chapter-grid';
import { ReadingText } from '@/components/reading-text';
import { StatTile } from '@/components/stat-tile';
import { useWindowDimensions } from 'react-native';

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

jest.mock('expo-glass-effect', () => ({
  GlassView: (props: { children?: ReactNode }) => props.children,
  isGlassEffectAPIAvailable: () => false,
  isLiquidGlassAvailable: () => false,
}));

jest.mock('expo-blur', () => ({
  BlurView: (props: { children?: ReactNode }) => props.children,
}));

jest.mock('@/primitives/parts/use-reduced-transparency', () => ({
  useReducedTransparency: () => false,
}));

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: jest.fn() }));

function scale(fontScale = 2) {
  jest.mocked(useWindowDimensions).mockReturnValue({ fontScale, scale: 1, width: tokens.size.churchPhotoHeight, height: tokens.size.churchPhotoHeight });
}

test.each([1, 1.5, 2])('row and hour layout at scale %s', async (fontScale) => {
  scale(fontScale);
  await render(<>
    <Row label="Size" value="Medium" />
    <HourRow name="Morning" timeLabel="Now" now label="Morning now" />
  </>);
  for (const [label, value] of [['Size', 'Medium'], ['Morning', 'Now']]) {
    const column = screen.getByText(label).parent;
    expect(column === screen.getByText(value).parent).toBe(fontScale !== 1);
    expect(column?.parent).toHaveStyle({ flexDirection: 'row' });
  }
});

test.each([ChurchCard, ResultRow, MapCard])('%p puts Mass below address', async (Card) => {
  scale();
  await render(<Card name="Parish" address="Street" photoLabel="Photo" time="17:30" timeLabel="Next" />);
  const info = screen.getByText('Street').parent;
  const time = screen.getByText('17:30').parent;
  expect(time?.parent).toBe(info);
  expect(time).toHaveStyle({ alignItems: 'stretch' });
  expect(screen.getByText('Next').parent).toBe(time);
});

test('rail holds two fixed marks', async () => {
  scale();
  await render(<TimelineRow weekday="T4" day={31} label="Date" />);
  for (const text of ['T4', '31']) {
    const mark = screen.getByText(text);
    expect(mark.parent).toHaveStyle({ width: tokens.size.timelineRail });
    expect(mark.props.allowFontScaling).toBe(false);
    expect(mark.props.numberOfLines).toBe(1);
  }
});

test('calendar gets the biggest round cell and fits two digits', async () => {
  scale();
  await render(<MonthGrid monthLabel="Month" yearLabel="2026" previousLabel="Prev" nextLabel="Next"
    weekdays={['T4']} weeks={[[{ key: '31', day: 31, label: 'Day' }]]} onChooseDay={jest.fn()} />);
  const day = screen.getByText('31');
  expect(day.props.adjustsFontSizeToFit).toBe(true);
  expect(day.parent).toHaveStyle({ width: tokens.size.chapterCell, height: tokens.size.chapterCell });
  expect(screen.getByText('Month').parent?.parent?.parent).toHaveStyle({ flexDirection: 'column' });
});

test.each([1, 2])('chapter columns and drop cap at scale %s', async (fontScale) => {
  scale(fontScale);
  await render(<ChapterGrid chapters={[1, 2, 3, 4, 150]} labelFor={String} onChoose={jest.fn()} />);
  expect(screen.root?.children).toHaveLength(fontScale === 1 ? 1 : 2);
  expect(screen.getByText('150').props.adjustsFontSizeToFit).toBe(fontScale === 2);
  await render(<ReadingText dropCap="7" verses={[{ number: 1, text: 'Verse' }]} />);
  if (fontScale === 1) expect(screen.getByText('7').parent).toHaveStyle({ flexDirection: 'row' });
  else {
    expect(screen.queryByText('7', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByLabelText('Verse').props.accessibilityValue.text).toBe('7 1');
    expect(screen.getByText('Verse', { includeHiddenElements: true }).parent?.parent?.props.onTextLayout).toBeUndefined();
  }
});

test('stat time fits one line', async () => {
  scale();
  await render(<StatTile label="Mass" value="17:30" />);
  expect(screen.getByText('17:30').props).toMatchObject({ adjustsFontSizeToFit: true, numberOfLines: 1 });
});


test('large calendar picker keeps the arrow next to a wrapping full month label', async () => {
  scale();
  const onPick = jest.fn();
  await render(<MonthGrid monthLabel="Tháng 12" yearLabel="2027" pickLabel="Chọn ngày" onPick={onPick}
    previousLabel="Prev" nextLabel="Next" weekdays={['T4']} weeks={[[]]} onChooseDay={jest.fn()} />);
  const text = screen.getByText('Tháng 12 2027');
  const lane = text.parent;
  expect(lane).toHaveStyle({ flex: 1 });
  expect(lane?.parent).toHaveStyle({ flexDirection: 'row', alignItems: 'center' });
  expect(lane?.parent?.props.style.flexWrap).toBeUndefined();
  expect(text.props.allowFontScaling).toBe(true);
  expect(text.props.numberOfLines).toBeUndefined();
  await fireEvent.press(screen.getByRole('button', { name: 'Chọn ngày' }));
  expect(onPick).toHaveBeenCalledTimes(1);
});
test('long primary CTA keeps its full label at system 200 percent with a dedicated vertical lane', async () => {
  scale();
  const label = 'Chọn nhà thờ để xem thông tin chi tiết';
  await render(<Button label={label} leadingIcon="church" />);
  const button = screen.getByRole('button', { name: label });
  const text = screen.getByText(label);
  expect(text.props.allowFontScaling).toBe(true);
  expect(text.props.numberOfLines).toBeUndefined();
  expect(text.parent).toHaveStyle({ flexDirection: 'column', width: '100%' });
  expect(button).toHaveStyle({ minHeight: tokens.size.button, paddingVertical: tokens.space.s8 });
});
