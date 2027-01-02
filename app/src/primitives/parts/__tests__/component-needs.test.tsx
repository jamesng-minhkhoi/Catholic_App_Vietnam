import { StyleSheet } from 'react-native';
import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, renderHook, screen } from '@testing-library/react-native';

import { useTheme } from '@/theme/use-theme';
import { PhotoFill } from '../photo-fill';
import { SideScroll } from '../side-scroll';

jest.mock('expo-image', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Image: (props: object) => <View {...props} testID="photo" /> };
});
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'Gradient' }));
jest.mock('../../soft-edge', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { SoftEdge: (props: object) => <View {...props} testID="fade" /> };
});

test('removes a failed image and leaves its backdrop', async () => {
  await render(<PhotoFill source="missing.jpg" />);
  const options = { includeHiddenElements: true };
  await fireEvent(screen.getByTestId('photo', options), 'error');
  expect(screen.queryByTestId('photo', options)).toBeNull();
  expect(screen.root?.props.accessibilityElementsHidden).toBe(true);
});

test('shows the right fade only while the row overflows to the right', async () => {
  const { result } = await renderHook(useTheme);
  const width = result.current.size.feastCardWidth;
  await render(<SideScroll fade />);
  const scroll = screen.root?.children[0];
  if (!scroll || typeof scroll === 'string') throw new Error('Missing scroll view');
  expect(scroll.props.horizontal).toBe(true);
  expect(scroll.props.showsHorizontalScrollIndicator).toBe(false);
  await fireEvent(scroll, 'layout', { nativeEvent: { layout: { width } } });
  await fireEvent(scroll, 'contentSizeChange', width * 2, result.current.size.chip);
  expect(screen.getByTestId('fade').props).toMatchObject({ placement: 'right', variant: 'rowFade' });
  await fireEvent.scroll(scroll, { nativeEvent: { contentOffset: { x: width, y: 0 } } });
  expect(screen.queryByTestId('fade')).toBeNull();
});

test('raised-chip rows reserve shadow space without shifting the control edges', async () => {
  const { result } = await renderHook(useTheme);
  const { s12, s16, s20 } = result.current.space;
  await render(<SideScroll fade shadowGutter />);
  const scroll = screen.root?.children[0];
  if (!scroll || typeof scroll === 'string') throw new Error('Missing scroll view');
  const wrap = StyleSheet.flatten(screen.root?.props.style);
  const viewport = StyleSheet.flatten(scroll.props.style);
  const content = StyleSheet.flatten(scroll.props.contentContainerStyle);
  expect(wrap).toMatchObject({ marginHorizontal: -s16 });
  expect(viewport).toMatchObject({ marginTop: -s12, marginBottom: -s20 });
  expect(content).toMatchObject({ paddingHorizontal: s16, paddingTop: s12, paddingBottom: s20 });
});
