import { test, expect } from '@jest/globals';
import { createMemoryStorage } from '../../services/storage';
import { createSampleRepositories } from './create-sample-repositories';

test('reset clears local user state without reseeding fixtures or erasing unrelated stored content', async () => {
  const storage = createMemoryStorage({ 'content.pack': 'preserve' });
  const repositories = createSampleRepositories(storage);
  expect((await repositories.notes.list()).length).toBeGreaterThan(0);
  expect((await repositories.saved.getSaved()).bible.length).toBeGreaterThan(0);
  await repositories.preferences.save({ language: 'en', theme: 'dark', textStep: 1, welcomeSeen: true });
  await repositories.reminders.update(async current => ({ ...current, daily_reading: { ...current.daily_reading, enabled: true } }));
  await repositories.resetUserData();
  expect(await repositories.notes.list()).toEqual([]);
  expect((await repositories.saved.getSaved()).bible).toEqual([]);
  const reloaded = createSampleRepositories(storage);
  expect(await reloaded.notes.list()).toEqual([]);
  expect(await reloaded.saved.getSaved()).toMatchObject({ bible: [], prayers: [], churches: [], recentHistory: [], readingPosition: null });
  expect((await reloaded.reminders.load()).daily_reading.enabled).toBe(false);
  expect(await reloaded.preferences.load()).toMatchObject({ language: 'vi', theme: 'system', welcomeSeen: false });
  expect(await storage.getItem('content.pack')).toBe('preserve');
});
