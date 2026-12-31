import { act, expect, mockPicker, nav, offline, press, render, screen, test } from '@/data/hooks/day-test-utils';
import { DataProvider } from '@/data/hooks';
import Calendar from '../../calendar';
import PickDate from '../index';

test('wheel commits only on confirmation, handles invalid input, and returns to today offline', async () => {
  await render(<DataProvider network={offline()}><Calendar /><PickDate /></DataProvider>);
  const wheel = mockPicker.mock.calls[0][0];
  expect(wheel.value.getDate()).toBe(30);
  await act(() => wheel.onValueChange({}, new Date(NaN)));
  expect(screen.getByText('Xem 30.12')).toBeOnTheScreen();
  await act(() => wheel.onValueChange({}, new Date(2028, 5, 15)));
  expect(screen.getByText('2026')).toBeOnTheScreen();
  await press('Xem 15.6');
  expect(screen.getByText('2028')).toBeOnTheScreen();
  expect(screen.getAllByText('Chưa có dữ liệu cho ngày này').length).toBeGreaterThan(0);
  await press('Hôm nay');
  expect(screen.getByText('2026')).toBeOnTheScreen();
  expect(nav.back).toHaveBeenCalledTimes(2);
});

test('close and feast address', async () => {
  await render(<DataProvider><PickDate /></DataProvider>);
  await press('Đóng');
  expect(nav.back).toHaveBeenCalled();
  await act(() => mockPicker.mock.calls[0][0].onValueChange({}, new Date(2027, 0, 1)));
  await press('Tìm ngày lễ');
  expect(nav.replace).toHaveBeenCalledWith({ pathname: '/feasts', params: { year: '2027' } });
});
