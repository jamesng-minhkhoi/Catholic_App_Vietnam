import { DataProvider, createSampleRepositories } from '@/data/hooks';
import { createMemoryStorage, expect, params, press, render, test } from '@/data/hooks/day-test-utils';
import PrayerReaderScreen from '../index';

test('prayer bookmark remains available after repository restart', async () => {
  const storage = createMemoryStorage();
  const repositories = createSampleRepositories(storage);
  const id = 'prayer-dang-ngay';
  params.mockReturnValue({ id });
  await render(<DataProvider repositories={repositories}><PrayerReaderScreen /></DataProvider>);
  await press('Lưu');
  expect((await createSampleRepositories(storage).saved.getSaved()).prayers.some(item => item.targetId === id)).toBe(true);
  await press('đã lưu');
  expect((await createSampleRepositories(storage).saved.getSaved()).prayers.some(item => item.targetId === id)).toBe(false);
});
