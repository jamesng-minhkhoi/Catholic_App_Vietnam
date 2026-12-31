import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { AppText } from '@/primitives/app-text';
import { ThemeScope } from '@/theme/use-theme';
import { tokens } from '@/theme/tokens.generated';
import { Dimensions, StyleSheet, useWindowDimensions } from 'react-native';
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

jest.mock('react-native-svg', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Svg: View, Path: View };
});

function checkGarment(subtitle: string, mode: 'light' | 'dark', scale: number) {
  const { side, gap, alignItems, bandWidth, outlineWidth } = scale === 1
    ? { side: 20, gap: tokens.gap.rowAccessory, alignItems: 'center' as const, bandWidth: 1.4, outlineWidth: 1.6 }
    : { side: 36, gap: tokens.gap.groupTight, alignItems: 'flex-start' as const, bandWidth: 1.8, outlineWidth: 2 };
  const text = screen.getByText(subtitle);
  expect(text.props.allowFontScaling).toBe(true);
  expect(text.props.numberOfLines).toBeUndefined();
  expect(text.parent).toHaveStyle({ flex: 1 });
  const group = text.parent?.parent;
  expect(group).toHaveStyle({ gap, alignItems });
  const icon = group?.children[0];
  if (!icon || typeof icon === 'string') throw new Error('Missing garment');
  expect(icon.props).toMatchObject({ accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' });
  const svg = icon.children[0];
  if (!svg || typeof svg === 'string') throw new Error('Missing SVG');
  expect(svg.props.width).toBe(side);
  const [fill, band, outline] = svg.children.filter(child => typeof child !== 'string').map(child => child.props);
  expect(fill.fill).toBe(tokens.color.vestmentRose.light);
  expect(contrast(fill.fill, band.stroke)).toBeGreaterThanOrEqual(3);
  expect(band.strokeWidth * side / 24).toBeCloseTo(bandWidth);
  expect(outline.strokeWidth * side / 24).toBeCloseTo(outlineWidth);
  for (const background of [tokens.color.page[mode], tokens.color.pressedRow[mode]]) {
    expect(contrast(outline.stroke, background)).toBeGreaterThanOrEqual(3);
    expect(contrast(StyleSheet.flatten(text.props.style).color, background)).toBeGreaterThanOrEqual(4.5);
  }
}

test.each(['light', 'dark'] as const)('scales the garment and keeps the label readable in %s', async mode => {
  const subtitle = 'Source subtitle, áo lễ hồng';
  const row = () => <ThemeScope mode={mode}>
    <TimelineRow weekday="T5" day={31} title="Title" subtitle={subtitle} vestmentVariant="rose"
      missingText="Missing" label={subtitle} onPress={jest.fn()} chevron />
  </ThemeScope>;
  for (const scale of [1, 2]) {
    jest.mocked(useWindowDimensions).mockReturnValue({ ...Dimensions.get('window'), fontScale: scale });
    if (scale === 1) await render(row());
    else await screen.rerender(row());
    checkGarment(subtitle, mode, scale);
    expect(screen.getByRole('button')).toHaveStyle({ minHeight: tokens.size.rowMin });
  }
});
