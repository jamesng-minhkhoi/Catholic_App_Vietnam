import { expect, fireEvent, render, screen, test } from '@/data/hooks/day-test-utils';
import { StyleSheet, withStatusBar } from '@/data/hooks/day-layout-test-utils';
import { DataProvider } from '@/data/hooks';
import { Group } from '@/primitives/group';
import { PhotoHeader } from '@/components/photo-header';
import Calendar from '../../calendar';
import Readings from '../../readings';
import Today from '../index';

type Node = ReturnType<typeof screen.getByText>;
function nodes(node: Node | null): Node[] {
  if (!node) return [];
  return [node, ...node.children.flatMap(child => typeof child === 'string' ? [] : nodes(child))];
}

function styles() {
  return nodes(screen.root).flatMap(node => [StyleSheet.flatten(node.props.style), StyleSheet.flatten(node.props.contentContainerStyle)]).filter(Boolean);
}

test('today reserves the sheet overlap and safe area, and scrolls the caption', async () => {
  await render(withStatusBar(<DataProvider><Today /></DataProvider>, 54));
  const hero = styles().find(style => style.minHeight === 492);
  expect([hero.paddingBottom, hero.paddingTop, hero.justifyContent]).toEqual([61, 54, 'flex-end']);
  expect(styles().some(style => style.marginTop === -36)).toBe(true);
  const title = 'Trong tuần Bát Nhật Giáng Sinh';
  expect(StyleSheet.flatten(screen.getByText(title).parent?.parent?.props.style).gap).toBe(6);
  const list = nodes(screen.root).find(node => node.props.onRefresh && node.props.onScroll);
  if (!list) throw Error('Missing photo scroll handler');
  await fireEvent.scroll(list, { nativeEvent: { contentOffset: { y: 131, x: 0 } } });
  await screen.rerender(withStatusBar(<DataProvider><Today /></DataProvider>, 54));
  const caption = screen.getAllByText(title, { includeHiddenElements: true })[1].parent;
  expect(StyleSheet.flatten(caption?.props.style).top).toBe(54);
  expect(caption).toHaveStyle({ opacity: 0.5 });
});

test('church uses its own minimum and tiles grow to fill the shared row', async () => {
  await render(<PhotoHeader variant="church" label="Church" />);
  expect(StyleSheet.flatten(screen.root?.props.style).minHeight).toBe(190);
  await screen.rerender(withStatusBar(<DataProvider><Today /></DataProvider>, 54));
  for (const name of [/17:30/, /Thánh Maria/]) {
    expect(StyleSheet.flatten(screen.getByRole('button', { name }).parent?.props.style).flexGrow).toBe(1);
  }
});

test('month picker keeps its arrow inline beside two fixed controls', async () => {
  await render(withStatusBar(<DataProvider><Calendar /></DataProvider>, 54));
  const picker = screen.getByRole('button', { name: 'Chọn ngày' });
  expect(StyleSheet.flatten(picker?.props.style).minHeight).toBe(44);
  const row = screen.getByText('2026').parent?.parent;
  expect(StyleSheet.flatten(row?.props.style).gap).toBe(4);
  expect(StyleSheet.flatten(row?.props.style).flexWrap).toBeUndefined();
  expect(nodes(picker).some(({ props }) => Number(props.width) === 18 &&
    StyleSheet.flatten(props.style)?.transform?.[0]?.rotate === '90deg')).toBe(true);
  const next = screen.getByRole('button', { name: 'Tháng sau' });
  expect(StyleSheet.flatten(next.parent?.parent?.props.style).gap).toBe(8);
  expect(StyleSheet.flatten(next.parent?.props.style).width).toBe(44);
  expect(StyleSheet.flatten(picker.parent?.parent?.props.style).flex).toBe(1);
});

test('five calendar weeks end at 372 with the last 14 of the handle on black', async () => {
  await render(withStatusBar(<DataProvider><Calendar /></DataProvider>, 54));
  expect(StyleSheet.flatten(screen.root?.props.style).paddingTop).toBe(62);
  expect(StyleSheet.flatten(screen.getByText('2026').parent?.parent?.parent?.parent?.parent?.parent?.parent?.props.style).gap).toBe(14);
  const clip = styles().find(style => style.overflow === 'hidden' && style.marginTop === 4);
  expect(clip.height).toBe(230);
  const band = styles().find(style => style.bottom === 0 && style.height === 14);
  const pages = styles().filter(style => style.flex === 1 && style.backgroundColor);
  expect(band.backgroundColor).toBe(pages[1].backgroundColor);
  expect(styles().some(style => style.paddingTop === 2 && style.paddingHorizontal === 16)).toBe(true);
});

test('reading controls stay inset and shadows have space inside the scroll view', async () => {
  await render(withStatusBar(<DataProvider><Readings /></DataProvider>, 54));
  const frame = styles()[0];
  expect([frame.paddingTop, frame.paddingLeft, frame.paddingRight]).toEqual([54, 16, 16]);
  const save = screen.getByRole('button', { name: 'Lưu' });
  expect(StyleSheet.flatten(save.parent?.props.style).width).toBe(44);
  expect(StyleSheet.flatten(save.parent?.parent?.parent?.props.style).paddingVertical).toBe(4);
  const scroller = nodes(screen.root).find(node => node.props.horizontal);
  expect(StyleSheet.flatten(scroller?.props.style).marginHorizontal).toBe(-16);
  const chips = StyleSheet.flatten(scroller?.props.contentContainerStyle);
  expect([chips.paddingHorizontal, chips.paddingTop, chips.paddingBottom]).toEqual([18, 16, 28]);
  expect(StyleSheet.flatten(screen.getByText('1 Ga 2,12-17').parent?.parent?.props.style).gap).toBe(18);
});

test('E2 frames only the field photo and centers tile numbers within their leading', async () => {
  await render(withStatusBar(<DataProvider><Today /></DataProvider>, 54));
  const photo = nodes(screen.root).find(node => node.props.contentFit === 'cover');
  const style = StyleSheet.flatten(photo?.props.style);
  expect(['left', 'top', 'width', 'height'].map((key, i) =>
    Math.round(parseFloat(style[key]) * (i % 2 ? 492 : 390) / 100))).toEqual([-110, -186, 540, 720]);
  const tile = StyleSheet.flatten(screen.getByRole('button', { name: /17:30/ }).props.style);
  expect([tile.paddingTop, tile.paddingBottom]).toEqual([14, 16]);
  expect(StyleSheet.flatten(screen.getByText('17:30').props.style).top).toBe(3);
});

test('T2 centers the circle and uses a literal word space before the year', async () => {
  await render(withStatusBar(<DataProvider><Calendar /></DataProvider>, 54));
  expect(screen.getByText('Tháng 12 2026')).toBeOnTheScreen();
  expect(styles().some(style => style.height === 5 && style.marginTop === -5)).toBe(true);
});

test('S1 uses a typed Aa and a grouped source link', async () => {
  await render(<Group />);
  const background = StyleSheet.flatten(screen.root?.props.style).backgroundColor;
  await screen.rerender(withStatusBar(<DataProvider><Readings /></DataProvider>, 54));
  const glyph = StyleSheet.flatten(screen.getByText('Aa').props.style);
  expect([glyph.fontSize, glyph.fontFamily]).toEqual([16, 'HankenGrotesk_400Regular']);
  const source = screen.getByRole('button', { name: 'Nguồn bản văn' });
  expect(StyleSheet.flatten(source.props.style).minHeight).toBe(68);
  const group = StyleSheet.flatten(source.parent?.parent?.props.style);
  expect([group.borderRadius, group.backgroundColor]).toEqual([20, background]);
  expect(nodes(source).filter(node => node.props.width).map(node => Number(node.props.width))).toEqual([24, 16]);
});
