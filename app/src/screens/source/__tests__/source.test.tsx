import { expect, jest, mockOpen, nav, offline, params, press, render, screen, test } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import Source from '../index';

const id = 'source-lectionary-sample';

async function show(url: string | null, disconnected = false) {
  params.mockReturnValue({ id });
  const repositories = createSampleRepositories();
  const item = await repositories.sources.getById(id);
  if (!item) throw new Error();
  jest.spyOn(repositories.sources, 'getById').mockResolvedValue({ ...item, url });
  const network = offline();
  if (!disconnected) jest.spyOn(network, 'getStatus').mockResolvedValue('online');
  await render(<DataProvider repositories={repositories} network={network}><Source /></DataProvider>);
}

test.each(['https://example.org/source', 'http://example.org/source'])('opens only the sample address %s', async url => {
  await show(url);
  await press('Mở trang nguồn');
  expect(mockOpen).toHaveBeenCalledWith(url);
  await press('Đóng');
  expect(nav.back).toHaveBeenCalled();
});

test('offline facts remain available', async () => {
  await show('https://example.org', true);
  expect(screen.getByText('1 Ga 2,12-17')).toBeOnTheScreen();
  expect(screen.getByText('Chưa có quyền phân phối')).toBeOnTheScreen();
  await press('Mở trang nguồn');
  expect(screen.getByText('Cần có mạng để mở trang nguồn')).toBeOnTheScreen();
  expect(mockOpen).not.toHaveBeenCalled();
});

test.each([null, 'file:///test', 'javascript:void(0)'])('missing or unsafe link %s', async url => {
  await show(url);
  expect(screen.getByText('Chưa có trang nguồn')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Mở trang nguồn' })).toBeDisabled();
});

test.each([true, false])('unknown or broken source %s', async error => {
  params.mockReturnValue({ id: 'unknown' });
  const repositories = createSampleRepositories();
  if (error) jest.spyOn(repositories.sources, 'getById').mockRejectedValue(new Error());
  await render(<DataProvider repositories={repositories}><Source /></DataProvider>);
  expect(screen.getByText('Không tìm thấy thông tin nguồn')).toBeOnTheScreen();
});
