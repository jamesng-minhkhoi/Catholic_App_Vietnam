import { AccessibilityInfo, StyleSheet, act, dispatchGuide, getGuideStep, expect, fireEvent, jest, nav, offline, params, press, render, screen, test } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import ReadingsScreen from '../index';

test('offline parts, bookmark, settings, source and both verse gestures', async () => {
  const reader = jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
  try {
  await render(<DataProvider network={offline()}><ReadingsScreen /></DataProvider>);
  expect(screen.getByText('1 Ga 2,12-17')).toBeOnTheScreen();
  await press('Chữ và màu trang');
  expect(nav.push).toHaveBeenCalledWith('/text-settings');
  await press('Lưu');
  await press('đã lưu');
  await press('Nguồn bản văn');
  expect(nav.push).toHaveBeenCalledWith({ pathname: '/source/[id]', params: { id: 'source-lectionary-sample' } });
  const verse = screen.getByRole('button', { name: /^Nội dung mẫu cho câu mười hai/ });
  await fireEvent.press(verse);
  await fireEvent(verse, 'longPress');
  expect(nav.push.mock.calls.slice(-2)).toEqual(Array(2).fill([{
    pathname: '/verse-actions',
    params: { date: '2026-12-30', part: 'r-2026-12-30-1', reference: '1 Ga 2,12-17', verse: '12' },
  }]));
  await fireEvent.press(screen.getByText('Đáp ca'));
  expect(screen.getByText('Tv 95 (mẫu)')).toBeOnTheScreen();
  expect(screen.getByText('Đ', { includeHiddenElements: true })).toBeOnTheScreen();
  const response = screen.getByText('Đ', { includeHiddenElements: true });
  expect(StyleSheet.flatten(response.props.style).fontSize).toBe(13);
  expect(response.props.children).toBe('Đ\u202f');
  nav.canGoBack.mockReturnValue(true);
  await press('Quay lại');
  expect(nav.back).toHaveBeenCalled();
  } finally { reader.mockRestore(); }
});

test('unlicensed reading retains source and reference', async () => {
  params.mockReturnValue({ date: '2026-12-31' });
  await render(<DataProvider><ReadingsScreen /></DataProvider>);
  expect(screen.getByText('1 Ga 2,18-21')).toBeOnTheScreen();
  expect(screen.getByText('Chưa có bản văn được cấp phép')).toBeOnTheScreen();
  await press('Mở trang nguồn');
  expect(nav.push).toHaveBeenCalledWith({ pathname: '/source/[id]', params: { id: 'source-lectionary-sample' } });
});

test.each([true, false])('error or unknown date, direct link %s', async failed => {
  params.mockReturnValue({ date: '2028-06-15' });
  nav.canGoBack.mockReturnValue(false);
  const repositories = createSampleRepositories();
  if (failed) jest.spyOn(repositories.readings, 'getReadingSet').mockRejectedValue(new Error());
  await render(<DataProvider repositories={repositories}><ReadingsScreen /></DataProvider>);
  expect(screen.getByText('Không tìm thấy bài đọc cho ngày này')).toBeOnTheScreen();
  expect(StyleSheet.flatten(screen.getByText('Không tìm thấy bài đọc cho ngày này').parent?.parent?.props.style).gap).toBe(20);
  await press('Quay lại');
  expect(nav.replace).toHaveBeenCalledWith('/');
});

test('bookmark survives reopening and a failed removal keeps it saved', async () => {
  const repositories = createSampleRepositories();
  const original = await repositories.saved.getSaved();
  const reader = <DataProvider repositories={repositories}><ReadingsScreen /></DataProvider>;
  await render(reader);
  await press('Lưu');
  expect(await repositories.saved.getSaved()).toMatchObject(original);
  await screen.unmount();
  await render(reader);
  jest.spyOn(repositories.saved, 'update').mockRejectedValue(new Error());
  await press('đã lưu');
  expect(screen.getByText('Không thực hiện được, thử lại')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'đã lưu' })).toBeOnTheScreen();
});

test('guide remains actionable when today has no reading', async () => {
  params.mockReturnValue({ date: '2028-06-15' });
  const dismissTo = jest.fn();
  Object.assign(nav, { dismissTo });
  dispatchGuide({ type: 'start' });
  dispatchGuide({ type: 'complete', action: 'read' });
  let rendered = false;
  try {
    await render(<DataProvider><ReadingsScreen /></DataProvider>);
    rendered = true;
    expect(screen.getByText('Không tìm thấy bài đọc cho ngày này')).toBeOnTheScreen();
    await press('Chữ và màu trang');
    expect(nav.push).toHaveBeenCalledWith('/text-settings');
    expect(getGuideStep()).toBe(3);
    await act(() => dispatchGuide({ type: 'complete', action: 'larger' }));
    await press('Quay lại');
    expect(getGuideStep()).toBe(5);
    expect(dismissTo).toHaveBeenCalledWith('/');
  } finally {
    if (rendered) await screen.unmount();
    dispatchGuide({ type: 'dismiss' });
  }
});
