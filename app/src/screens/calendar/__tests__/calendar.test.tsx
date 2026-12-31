import { act, expect, impact, jest, nav, offline, press, render, retap, screen, test } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import CalendarScreen from '../index';

test('offline agenda crosses the year, including the whole feast row', async () => {
  await render(<DataProvider network={offline()}><CalendarScreen /></DataProvider>);
  expect(screen.getByText('Tháng 1, 2027')).toBeOnTheScreen();
  await press('Chọn ngày');
  expect(nav.push).toHaveBeenCalledWith('/pick-date');
  await press(/Thứ Tư, 30 tháng 12, hôm nay, Trong tuần/);
  await press(/Thứ Sáu, 1 tháng 1, Thánh Maria/);
  await press(/Thứ Hai, 4 tháng 1, Chưa có dữ liệu/);
  for (const date of ['2026-12-30', '2027-01-01', '2027-01-04']) {
    expect(nav.push).toHaveBeenCalledWith({ pathname: '/readings/[date]', params: { date } });
  }
  expect(screen.queryByText('Đọc bài')).toBeNull();
});

test('select, fold, navigate and return to today', async () => {
  await render(<DataProvider><CalendarScreen /></DataProvider>);
  expect(screen.getByRole('button', { name: '30 tháng 12, hôm nay' }).props.accessibilityState.selected).toBe(true);
  await press('31 tháng 12');
  expect(screen.queryByText('Áo lễ trắng')).toBeNull();
  await press('Thu gọn lịch');
  expect(impact).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: 'Mở cả tháng' })).toBeOnTheScreen();
  await press('Tháng sau');
  expect(screen.getByText('2027')).toBeOnTheScreen();
  await press('Tháng trước');
  await act(retap);
  expect(screen.getByText('Áo lễ trắng')).toBeOnTheScreen();
});

test('unreadable months keep the grid and show missing dates', async () => {
  const repositories = createSampleRepositories();
  jest.spyOn(repositories.days, 'getMonth').mockImplementation(() => { throw new Error(); });
  await render(<DataProvider repositories={repositories}><CalendarScreen /></DataProvider>);
  expect(screen.getAllByText('Chưa có dữ liệu cho ngày này').length).toBeGreaterThan(0);
  await press('Tháng sau');
  expect(screen.getByText('Tháng 1')).toBeOnTheScreen();
});
