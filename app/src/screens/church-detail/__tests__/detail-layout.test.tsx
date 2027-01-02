import { Dimensions, StyleSheet, expect, jest, params, render, screen, test } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import ChurchDetail from '../index';

const name = 'Tân Định';
const address = '289 Hai Bà Trưng, phường Xuân Hòa, Thành phố Hồ Chí Minh';

test.each([1, 2])('S5 detail keeps name below the photo and body address at system scale %s', async scale => {
  const window = Dimensions.get('window');
  const dimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({ ...window, fontScale: scale });
  try {
    params.mockReturnValue({ id: 'church-hcm-tan-dinh' });
    await render(<DataProvider repositories={createSampleRepositories(undefined, true)}><ChurchDetail /></DataProvider>);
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
  } finally { dimensions.mockRestore(); }
});
