import { expect, fireEvent, jest, mockWrite, nav, offline, press, render, screen, test } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import Readings from '../../readings';
import TextSettings from '../index';

test('size and theme persist offline even when brightness fails', async () => {
  mockWrite.mockRejectedValueOnce(new Error());
  const repositories = createSampleRepositories();
  await render(<DataProvider network={offline()} repositories={repositories}><Readings /><TextSettings /></DataProvider>);
  await fireEvent(screen.getByRole('adjustable'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
  expect(screen.getByText('Không đổi được độ sáng trên máy này')).toBeOnTheScreen();
  await press('Chữ lớn hơn');
  expect(screen.getByRole('button', { name: 'Chữ lớn hơn' })).toBeDisabled();
  await fireEvent.press(screen.getByRole('radio', { name: 'Tối' }));
  expect(await repositories.preferences.load()).toMatchObject({ theme: 'dark', textStep: 1 });
  await press('Chữ nhỏ hơn');
  await fireEvent.press(screen.getByRole('radio', { name: 'Sáng' }));
  expect(await repositories.preferences.load()).toMatchObject({ theme: 'light', textStep: 0 });
  await press('Đóng');
  expect(nav.back).toHaveBeenCalled();
});

test('settings failure shows the supplied retry copy', async () => {
  const repositories = createSampleRepositories();
  jest.spyOn(repositories.preferences, 'save').mockRejectedValue(new Error());
  await render(<DataProvider repositories={repositories}><TextSettings /></DataProvider>);
  await press('Chữ nhỏ hơn');
  expect(screen.getByText('Không đổi được cài đặt, thử lại')).toBeOnTheScreen();
});
