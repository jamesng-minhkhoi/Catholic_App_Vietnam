import { act, expect, fireEvent, jest, nav, offline, press, render, retap, screen, test } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import TodayScreen from '../index';

test('saved Mass, next feast and readings still open offline', async () => {
  offline();
  await render(<DataProvider><TodayScreen /></DataProvider>);
  expect(screen.getByText('Trong tuần Bát Nhật Giáng Sinh')).toBeOnTheScreen();
  expect(screen.getByText('Áo lễ trắng, 22 tháng 11 âm')).toBeOnTheScreen();
  expect(screen.getByText('Đang dùng bản lưu ngày 29.12')).toBeOnTheScreen();
  await press('Đọc bài');
  await press(/Thánh lễ gần nhất.*17:30/);
  await press(/Thánh Maria/);
  expect(nav.push.mock.calls).toEqual([
    [{ pathname: '/readings/[date]', params: { date: '2026-12-30' } }],
    [{ pathname: '/church/[id]', params: { id: 'church-mau-a' } }],
    [{ pathname: '/day/[date]', params: { date: '2027-01-01' } }],
  ]);
  await act(retap);
});

test('find Mass without a saved parish, keep the day after a failed refresh', async () => {
  const repositories = createSampleRepositories();
  const timetable = jest.spyOn(repositories.churches, 'getTimetable');
  await repositories.saved.replace({ ...await repositories.saved.getSaved(), churches: [] });
  await render(<DataProvider repositories={repositories}><TodayScreen /></DataProvider>);
  expect(timetable).not.toHaveBeenCalled();
  await press('Tìm giờ lễ');
  expect(nav.navigate).toHaveBeenCalledWith('/churches');
  jest.spyOn(repositories.days, 'getDay').mockRejectedValue(new Error());
  let list = screen.getByText('Đọc bài').parent;
  while (list && !list.props.onRefresh) list = list.parent;
  if (!list) throw new Error('Missing refresh control');
  await fireEvent(list, 'refresh');
  expect(screen.getByText('Không cập nhật được, đang dùng bản lưu')).toBeOnTheScreen();
  expect(screen.getByText('Đọc bài')).toBeOnTheScreen();
});

test.each([true, false])('missing day or repository failure %s', async failed => {
  const repositories = createSampleRepositories();
  const load = jest.spyOn(repositories.days, 'getDay');
  if (failed) load.mockRejectedValue(new Error());
  else load.mockResolvedValue(null);
  await render(<DataProvider repositories={repositories}><TodayScreen /></DataProvider>);
  expect(screen.getByText('Chưa có dữ liệu cho ngày này')).toBeOnTheScreen();
  await press('Nguồn và bản quyền');
  expect(nav.push).toHaveBeenCalledWith('/sources');
});
