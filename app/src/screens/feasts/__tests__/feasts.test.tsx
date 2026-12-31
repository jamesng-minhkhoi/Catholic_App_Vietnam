import { expect, fireEvent, jest, nav, params, offline, press, render, screen, test } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import Feasts from '../index';

test('offline filters, aliases with đ, accents, empty and day address', async () => {
  params.mockReturnValue({ year: '2027' });
  await render(<DataProvider network={offline()}><Feasts /></DataProvider>);
  expect(screen.getByText('Chúa Hiển Linh')).toBeOnTheScreen();
  expect(screen.queryByText(/Thánh Basiliô/)).toBeNull();
  await fireEvent.press(screen.getByText('Tất cả'));
  expect(screen.getByText(/Thánh Basiliô/)).toBeOnTheScreen();
  const field = screen.getByPlaceholderText('Tên lễ, tên thánh');
  await fireEvent.changeText(field, 'xxxx');
  expect(screen.getByText('Không tìm thấy')).toBeOnTheScreen();
  for (const query of ['Đức Mẹ', 'duc me', 'me thien chua']) {
    await fireEvent.changeText(field, query);
    expect(screen.getByText('Thánh Maria, Mẹ Thiên Chúa')).toBeOnTheScreen();
  }
  await press('Thánh Maria, Mẹ Thiên Chúa');
  expect(nav.push).toHaveBeenCalledWith({ pathname: '/day/[date]', params: { date: '2027-01-01' } });
  await press('Quay lại');
  expect(nav.replace).toHaveBeenCalledWith('/calendar');
});

test.each([false, true])('missing year or repository failure %s', async error => {
  jest.setSystemTime(new Date('2029-01-01'));
  const repositories = createSampleRepositories();
  if (error) jest.spyOn(repositories.feasts, 'listByYear').mockRejectedValue(new Error());
  await render(<DataProvider repositories={repositories}><Feasts /></DataProvider>);
  expect(screen.getByText('Chưa có dữ liệu năm này')).toBeOnTheScreen();
});
