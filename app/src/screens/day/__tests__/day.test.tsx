import { expect, jest, nav, offline, params, press, render, screen, test } from '@/data/hooks/day-test-utils';
import { Redirect } from 'expo-router';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import Day from '../index';

test('offline feast links each part, source, read and bookmark', async () => {
  const date = '2027-01-01';
  params.mockReturnValue({ date });
  await render(<DataProvider network={offline()}><Day /></DataProvider>);
  expect(screen.getByText('Thánh Maria, Mẹ Thiên Chúa')).toBeOnTheScreen();
  for (const [name, part] of [[/Ds 6/, '1'], [/Tv 66/, 'psalm'], [/Gl 4/, '2'], [/Lc 2/, 'gospel']] as const) {
    await press(name);
    expect(nav.push).toHaveBeenLastCalledWith({ pathname: '/readings/[date]', params: { date, part: 'r-' + date + '-' + part } });
  }
  await press('Đọc bài');
  expect(nav.push).toHaveBeenLastCalledWith({ pathname: '/readings/[date]', params: { date } });
  await press('Nguồn lịch mẫu');
  expect(nav.push).toHaveBeenLastCalledWith({ pathname: '/source/[id]', params: { id: 'source-calendar-sample' } });
  await press('Lưu ngày này');
  await press('đã lưu');
  await press('Quay lại');
  expect(nav.replace).toHaveBeenCalledWith('/calendar');
});

test.each([true, false])('missing or failed day leaves a source route %s', async error => {
  params.mockReturnValue({ date: error ? '2029-01-01' : '2028-06-15' });
  const repositories = createSampleRepositories();
  if (error) jest.spyOn(repositories.days, 'getDay').mockRejectedValue(new Error());
  await render(<DataProvider repositories={repositories}><Day /></DataProvider>);
  expect(screen.getByText('Chưa có dữ liệu cho ngày này')).toBeOnTheScreen();
  expect(screen.queryByText('Đọc bài')).toBeNull();
  await press(error ? 'Nguồn và bản quyền' : 'Nguồn lịch mẫu');
  expect(nav.push).toHaveBeenCalledWith(error ? '/sources' : { pathname: '/source/[id]', params: { id: 'source-calendar-sample' } });
});

test('invalid day returns to calendar with notice', async () => {
  params.mockReturnValue({ date: 'bad' });
  await render(<DataProvider><Day /></DataProvider>);
  expect(jest.mocked(Redirect).mock.calls[0][0].href).toEqual({ pathname: '/calendar', params: { invalidDay: 'bad' } });
});
