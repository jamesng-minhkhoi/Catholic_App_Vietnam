import { act, expect, impact, jest, nav, offline, press, render, retap, screen, test } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider, type Repositories } from '@/data/hooks';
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

test('keeps the source subtitle once in the row and feast card announcements', async () => {
  await render(<DataProvider><CalendarScreen /></DataProvider>);
  for (const name of [
    'Thứ Tư, 30 tháng 12, hôm nay, Trong tuần Bát Nhật Giáng Sinh, Áo lễ trắng',
    'Thứ Năm, 31 tháng 12, Trong tuần Bát Nhật Giáng Sinh, Thánh Silvester I, áo lễ trắng',
    'Thứ Sáu, 1 tháng 1, Thánh Maria, Mẹ Thiên Chúa, Lễ trọng, áo lễ trắng',
  ]) {
    expect(screen.getByRole('button', { name })).toBeOnTheScreen();
  }
  for (const text of ['Áo lễ trắng', 'Thánh Silvester I, áo lễ trắng', 'Lễ trọng, áo lễ trắng']) {
    const indicator = screen.getAllByText(text)[0].parent?.parent?.children[0];
    if (!indicator || typeof indicator === 'string') throw new Error('Missing indicator');
    expect(indicator.props.accessibilityElementsHidden).toBe(true);
  }
});

type SampleDay = NonNullable<Awaited<ReturnType<Repositories['days']['getDay']>>>;
const labels: Record<NonNullable<SampleDay['vestmentColor']>, string> = {
  white: 'Áo lễ trắng', red: 'Áo lễ đỏ', green: 'Áo lễ xanh',
  purple: 'Áo lễ tím', rose: 'Áo lễ hồng', black: 'Áo lễ đen',
};

async function renderDay(vestmentColor: SampleDay['vestmentColor'], vestmentLabelVi: string | null) {
  const repositories = createSampleRepositories();
  const day = await repositories.days.getDay('2026-12-30');
  if (!day) throw new Error('Missing sample day');
  jest.spyOn(repositories.days, 'getMonth').mockResolvedValueOnce([
    { ...day, subtitleVi: 'Rank', vestmentColor, vestmentLabelVi },
  ]).mockResolvedValue(null);
  await render(<DataProvider repositories={repositories}><CalendarScreen /></DataProvider>);
}

test.each(Object.keys(labels))('writes and announces the supplied %s label', async color => {
  if (!isDayColor(color)) throw new Error(color);
  await renderDay(color, labels[color]);
  const text = ['Rank', labels[color]].join(', ');
  const label = screen.getByText(text);
  expect(label).toBeOnTheScreen();
  expect(label.parent?.parent?.children).toHaveLength(labels[color] === labels.white ? 2 : 1);
  expect(screen.getByRole('button', { name: ['Thứ Tư, 30 tháng 12, hôm nay, Trong tuần Bát Nhật Giáng Sinh', text].join(', ') }))
    .toBeOnTheScreen();
});

function isDayColor(value: string): value is keyof typeof labels {
  return Object.hasOwn(labels, value);
}

test.each([null, labels.white])('unknown color preserves supplied words (%s)', async label => {
  await renderDay(null, label);
  const subtitle = ['Rank', label].filter(Boolean).join(', ');
  expect(screen.getByText(subtitle)).toBeOnTheScreen();
});

test('a color without a source label never produces a lone indicator', async () => {
  const repositories = createSampleRepositories();
  const day = await repositories.days.getDay('2026-12-30');
  if (!day) throw new Error('Missing sample day');
  await renderDay(day.vestmentColor, null);
  expect(screen.getByText('Rank')).toBeOnTheScreen();
  expect(screen.queryByText(/Áo lễ/i)).toBeNull();
});
