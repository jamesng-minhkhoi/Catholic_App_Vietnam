import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Platform, StyleSheet } from 'react-native';
import { StainedGlass } from '@/primitives/parts/stained-glass';
import { blankWindowRegion } from '@/primitives/parts/use-window-region';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { tokens } from '@/theme/tokens.generated';
import { ThemeScope } from '@/theme/use-theme';

jest.mock('@/primitives/parts/use-large-text', () => ({ useLargeText: jest.fn(() => false) }));
jest.mock('expo-linear-gradient', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { LinearGradient: (props: object) => <View {...props} testID="glass-scrim" /> };
});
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

const measuredRegion = blankWindowRegion(600, 204, 0, 20, 16)!;

function windowView(mode: 'light' | 'dark' = 'dark') {
  return <ThemeScope mode={mode}><StainedGlass photo="lancets" {...measuredRegion} /></ThemeScope>;
}

test('decorative background is absolute, clipped and never consumes layout space', async () => {
  await render(windowView());
  const photo = screen.getByTestId('glass-photo', { includeHiddenElements: true });
  expect(photo.props).toMatchObject({ contentFit: 'contain', accessible: false });
  expect(screen.queryByTestId('glass-photo')).toBeNull();
  const artwork = photo.parent?.parent;
  const frame = artwork?.parent;
  expect(frame?.props).toMatchObject({ pointerEvents: 'none', accessible: false, accessibilityElementsHidden: true });
  expect(StyleSheet.flatten(frame?.props.style)).toMatchObject({ position: 'absolute', ...measuredRegion, overflow: 'hidden' });
  expect(StyleSheet.flatten(artwork?.props.style)).toMatchObject({ position: 'absolute', opacity: 0.75 });
  expect(StyleSheet.flatten(frame?.props.style).flexGrow).toBeUndefined();
  const scrim = screen.getByTestId('glass-scrim', { includeHiddenElements: true });
  expect(scrim.props.colors).toEqual(tokens.gradient.stainedGlassBackdrop.colors);
  expect(scrim.props.colors[0]).toBe(tokens.color.page.dark);
  expect(scrim.props.colors.at(-1)).toBe(tokens.color.page.dark);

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

test('artwork only appears below measured content and footer, above reserved CTA/tab area', () => {
  const region = blankWindowRegion(600, 210, 40, 90, 16);
  expect(region?.top).toBe(266);
  expect(region?.bottom).toBe(90);
  expect(blankWindowRegion(500, 280, 40, 90, 16)).toBeNull();
  expect(blankWindowRegion(600, null, 40, 90, 16)).toBeNull();
  expect(blankWindowRegion(600, 210, null, 90, 16)).toBeNull();
});
