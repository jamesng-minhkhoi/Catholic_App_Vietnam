import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { AppText } from '@/primitives/app-text';
import { ThemeScope } from '@/theme/use-theme';
import { tokens } from '@/theme/tokens.generated';
import { Dimensions, StyleSheet, useWindowDimensions } from 'react-native';
import { TimelineRow } from '@/components/timeline-row';
import { FeastCard } from '@/components/feast-card';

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

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: jest.fn(() => ({
  fontScale: 1,
})) }));

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map(start => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

test('backs the full feast title when enlarged text extends above the photo fade', async () => {
  jest.mocked(useWindowDimensions).mockReturnValue({ ...Dimensions.get('window'), fontScale: 2 });
  await render(<FeastCard title="Title" label="Title" subtitle="Áo lễ trắng" vestmentVariant="outlined" />);
  expect(screen.getByText('Title').parent).toHaveStyle({ backgroundColor: tokens.color.factChipBg.light });
});

test.each(['light', 'dark'] as const)('white vestment at 200%% in %s mode', async mode => {
  jest.mocked(useWindowDimensions).mockReturnValue({ ...Dimensions.get('window'), fontScale: 2 });
  const subtitle = 'Thánh Silvester I, áo lễ trắng';
  await render(<ThemeScope mode={mode}>
    <TimelineRow weekday="T5" day={31} title="Title" subtitle={subtitle} vestmentVariant="outlined"
      missingText="Missing" label={subtitle} onPress={jest.fn()} chevron />
  </ThemeScope>);
  const text = screen.getByText(subtitle);
  expect(text.props.allowFontScaling).toBe(true);
  expect(text.props.numberOfLines).toBeUndefined();
  expect(text.parent).toHaveStyle({ flex: 1 });
  const rim = text.parent?.parent?.children[0];
  if (!rim || typeof rim === 'string') throw new Error('Missing outline');
  expect(rim.props).toMatchObject({ accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' });
  const fill = rim.children[0];
  if (!fill || typeof fill === 'string') throw new Error('Missing fill');
  expect(fill).toHaveStyle({ backgroundColor: tokens.color.page.light, width: tokens.size.hourDot });
  const border = StyleSheet.flatten(rim.props.style);
  expect(border.width - tokens.size.hourDot).toBeGreaterThanOrEqual(4);
  expect(contrast(border.backgroundColor, tokens.color.page.light)).toBeGreaterThanOrEqual(3);
  for (const background of [tokens.color.page[mode], tokens.color.pressedRow[mode]]) {
    expect(contrast(border.backgroundColor, background)).toBeGreaterThanOrEqual(3);
    expect(contrast(StyleSheet.flatten(text.props.style).color, background)).toBeGreaterThanOrEqual(4.5);
  }
  if (mode === 'dark') {
    expect(contrast(border.backgroundColor, tokens.color.photoBackdrop.dark)).toBeGreaterThanOrEqual(3);
    expect(contrast(tokens.color.onPhotoSubtitle.dark, tokens.color.photoBackdrop.dark)).toBeGreaterThanOrEqual(4.5);
  }
  expect(screen.getByRole('button')).toHaveStyle({ minHeight: tokens.size.rowMin });
});
