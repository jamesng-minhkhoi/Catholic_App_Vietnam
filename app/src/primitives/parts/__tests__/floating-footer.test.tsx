import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { expect, test } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { tokens } from '@/theme/tokens.generated';
import { useTheme } from '@/theme/use-theme';
import { useFloatingFooter } from '../floating-footer';

function layout(height: number): LayoutChangeEvent {
  return { nativeEvent: { layout: { height, width: 0, x: 0, y: 0 } } } as LayoutChangeEvent;
}

test('floating footer is positioned over content and reserves its actual measured clearance', async () => {
  const { result, rerender } = await renderHook(({ visible }: { visible: boolean }) => useFloatingFooter(<View />, useTheme(), visible), { initialProps: { visible: true } });
  const viewport = tokens.size.roundButton * 8;
  const measured = tokens.size.roundButton * 5;
  await act(() => result.current.onLayout(layout(viewport)));
  const overlay = result.current.overlay!;
  expect(StyleSheet.flatten(overlay.props.style)).toMatchObject({ position: 'absolute', bottom: tokens.space.s8, paddingHorizontal: tokens.size.sideMargin });
  expect(StyleSheet.flatten(overlay.props.children.props.style).maxHeight).toBe(viewport - tokens.size.roundButton - tokens.space.s8 * 2);
  await act(() => overlay.props.onLayout(layout(measured)));
  expect(result.current.clearance).toBe(measured + tokens.space.s8 * 2);
  await rerender({ visible: false });
  expect(result.current.overlay).toBeUndefined();
  expect(result.current.clearance).toBe(0);
});
