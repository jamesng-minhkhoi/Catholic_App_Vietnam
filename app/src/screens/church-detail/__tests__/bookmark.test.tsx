import { DataProvider, createSampleRepositories } from '@/data/hooks';
import { createMemoryStorage, expect, press, render, screen, test, params } from '@/data/hooks/day-test-utils';
import ChurchDetailScreen from '../index';

test('church bookmark toggles and survives a new repository instance', async () => {
  const storage = createMemoryStorage();
  const repositories = createSampleRepositories(storage);
  const churches = await repositories.churches.list();
  const existing = await repositories.saved.getSaved();
  const church = churches.find(item => !existing.churches.some(mark => mark.churchId === item.id));
  if (!church) throw new Error('missing fixture');
  params.mockReturnValue({ id: church.id });
  await render(<DataProvider repositories={repositories}><ChurchDetailScreen /></DataProvider>);
  await press('Lưu nhà thờ');
  expect(screen.getByRole('button', { name: 'đã lưu' })).toBeOnTheScreen();
  expect((await createSampleRepositories(storage).saved.getSaved()).churches.some(item => item.churchId === church.id)).toBe(true);
  await press('đã lưu');
  expect((await createSampleRepositories(storage).saved.getSaved()).churches.some(item => item.churchId === church.id)).toBe(false);
});
