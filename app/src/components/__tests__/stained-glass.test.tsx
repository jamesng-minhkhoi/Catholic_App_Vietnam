import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Platform, StyleSheet } from 'react-native';
import { StainedGlass } from '@/primitives/parts/stained-glass';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { tokens } from '@/theme/tokens.generated';
import { ThemeScope } from '@/theme/use-theme';

jest.mock('@/primitives/parts/use-large-text', () => ({ useLargeText: jest.fn(() => false) }));
jest.mock('expo-image', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Image: (props: object) => <View {...props} testID="glass-photo" /> };
});

const original = Platform.OS;
beforeEach(() => {
  Platform.OS = 'ios';
  jest.spyOn(AccessibilityInfo, 'isDarkerSystemColorsEnabled').mockResolvedValue(false);
  jest.spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled').mockResolvedValue(false);
  jest.spyOn(AccessibilityInfo, 'isHighTextContrastEnabled').mockResolvedValue(false);
});
afterEach(() => {
  Platform.OS = original;
  jest.restoreAllMocks();
});

function windowView(mode: 'light' | 'dark' = 'dark') {
  return <ThemeScope mode={mode}><StainedGlass photo="rose" /></ThemeScope>;
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map(start => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test('a 75% decorative photograph uses its own clipped, noninteractive layout space', async () => {
  await render(windowView());
  const photo = screen.getByTestId('glass-photo', { includeHiddenElements: true });
  expect(photo.props).toMatchObject({ contentFit: 'contain', accessible: false });
  expect(photo.props.transition).toBeUndefined();
  expect(screen.queryByTestId('glass-photo')).toBeNull();
  const frame = photo.parent?.parent;
  expect(frame?.props).toMatchObject({
    pointerEvents: 'none', accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants',
  });
  const style = StyleSheet.flatten(frame?.props.style);
  expect(style).toMatchObject({ opacity: 0.75, overflow: 'hidden', flexGrow: 1 });
  expect(style.position).toBeUndefined();
  // Text is on the independent page surface, not on the decorative photo.
  const page = luminance(tokens.color.page.dark);
  const ratio = (hex: string) => (luminance(hex) + 0.05) / (page + 0.05);
  expect(ratio(tokens.color.text.dark)).toBeGreaterThanOrEqual(4.5);
  expect(ratio(tokens.color.textQuiet.dark)).toBeGreaterThanOrEqual(4.5);
  expect(ratio(tokens.color.textLargeGrey.dark)).toBeGreaterThanOrEqual(3);
});

test('a compact header photo starts after the measured month title, never over its text', async () => {
  const titleEnd = 148;
  await render(<ThemeScope mode="dark"><StainedGlass photo="rose" small after={titleEnd} /></ThemeScope>);
  const frame = screen.getByTestId('glass-photo', { includeHiddenElements: true }).parent?.parent;
  expect(StyleSheet.flatten(frame?.props.style)).toMatchObject({ left: titleEnd + tokens.space.s4, right: tokens.space.s4, height: tokens.space.s32, opacity: 0.75, overflow: 'hidden' });
});

test('light theme and large text leave the page plain', async () => {
  await render(windowView('light'));
  expect(screen.toJSON()).toBeNull();
  jest.mocked(useLargeText).mockReturnValueOnce(true);
  await screen.rerender(windowView());
  expect(screen.toJSON()).toBeNull();
});

test('iOS responds to contrast and transparency changes while mounted', async () => {
  const listen = jest.spyOn(AccessibilityInfo, 'addEventListener');
  await render(windowView());
  expect(screen.toJSON()).not.toBeNull();
  jest.mocked(AccessibilityInfo.isDarkerSystemColorsEnabled).mockResolvedValue(true);
  const change = listen.mock.calls.slice().reverse().find(([event]) => event === 'darkerSystemColorsChanged');
  await act(async () => { change?.[1](true); });
  expect(screen.toJSON()).toBeNull();
  jest.mocked(AccessibilityInfo.isDarkerSystemColorsEnabled).mockResolvedValue(false);
  jest.mocked(AccessibilityInfo.isReduceTransparencyEnabled).mockResolvedValue(true);
  await act(async () => { change?.[1](false); });
  expect(screen.toJSON()).toBeNull();
});

test('Android high text contrast and failed preference queries leave the page plain', async () => {
  Platform.OS = 'android';
  jest.mocked(AccessibilityInfo.isHighTextContrastEnabled).mockResolvedValue(true);
  await render(windowView());
  expect(screen.toJSON()).toBeNull();
  await screen.unmount();
  jest.mocked(AccessibilityInfo.isHighTextContrastEnabled).mockRejectedValue(new Error());
  await render(windowView());
  expect(screen.toJSON()).toBeNull();
});
