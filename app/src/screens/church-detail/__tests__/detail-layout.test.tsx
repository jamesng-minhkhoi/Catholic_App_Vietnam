import { Dimensions, StyleSheet, expect, jest, params, render, screen, test, tokens, SafeAreaInsetsContext } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import ChurchDetail from '../index';
import { ThemeScope } from '@/theme/use-theme';


type Node = ReturnType<typeof screen.getByText>;
function nodes(node: Node | null): Node[] {
  if (!node) return [];
  return [node, ...node.children.flatMap(child => typeof child === 'string' ? [] : nodes(child))];
}

const testTop = tokens.size.statusBar + tokens.space.s8;
const name = 'Tân Định';
const address = '289 Hai Bà Trưng, phường Xuân Hòa, Thành phố Hồ Chí Minh';

test.each([1, 2])('S5 detail keeps name below the photo and body address at system scale %s', async scale => {
  const window = Dimensions.get('window');
  const dimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({ ...window, fontScale: scale });
  try {
    params.mockReturnValue({ id: 'church-hcm-tan-dinh' });
    await render(<SafeAreaInsetsContext.Provider value={{ top: testTop, bottom: 0, left: 0, right: 0 }}><ThemeScope mode="dark"><DataProvider repositories={createSampleRepositories(undefined, true)}><ChurchDetail /></DataProvider></ThemeScope></SafeAreaInsetsContext.Provider>);
    const title = screen.getByRole('header', { name });
    const location = screen.getByText(address);
    const titleStyle = StyleSheet.flatten(title.props.style);
    const addressStyle = StyleSheet.flatten(location.props.style);
    expect([titleStyle.fontSize, titleStyle.lineHeight]).toEqual([28, 36]);
    expect([addressStyle.fontSize, addressStyle.lineHeight, addressStyle.fontFamily]).toEqual([17, 24, 'HankenGrotesk_400Regular']);
    expect(title.props.numberOfLines).toBeUndefined();
    expect(location.props.numberOfLines).toBeUndefined();
    expect(title.props.allowFontScaling).toBe(true);
    expect(location.props.allowFontScaling).toBe(true);
    expect(StyleSheet.flatten(title.parent?.parent?.props.style).marginTop).toBe(-28);
    expect(title.parent).not.toBe(location.parent);
    expect(screen.queryByRole('image', { name })).toBeNull();
    expect(screen.getByRole('header', { name: 'Chưa xác minh giờ lễ' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Chỉ đường' })).toBeOnTheScreen();
    const scrim = nodes(screen.root).filter(node => node.props.pointerEvents === 'none' && StyleSheet.flatten(node.props.style)?.backgroundColor === tokens.color.photoBackdrop.light && StyleSheet.flatten(node.props.style)?.height === testTop);
    if (scale === 1) expect(scrim).toHaveLength(0);
    else {
      expect(scrim).toHaveLength(1);
      expect(scrim[0]).toHaveStyle({ position: 'absolute', top: 0, height: testTop });
      expect(scrim[0].props.accessibilityElementsHidden).toBe(true);
    }
    expect(location.props.maxFontSizeMultiplier).toBeUndefined();
  } finally { dimensions.mockRestore(); }
});
