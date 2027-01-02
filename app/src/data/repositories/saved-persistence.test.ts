import { describe, expect, it } from '@jest/globals';
import { SampleSavedRepository } from './saved-repository';
import { createMemoryStorage } from '../../services/storage';

describe('saved collection storage', () => {
  it('persists and clears the selected home church', async () => {
    const storage = createMemoryStorage();
    const repository = new SampleSavedRepository(storage);
    await repository.update(current => ({ ...current, homeChurchId: 'church-hcm-duc-ba' }));
    expect((await new SampleSavedRepository(storage).getSaved()).homeChurchId).toBe('church-hcm-duc-ba');
    await repository.update(current => ({ ...current, homeChurchId: null }));
    expect((await new SampleSavedRepository(storage).getSaved()).homeChurchId).toBeNull();
  });
  it('serializes independent updates without losing either one after restart', async () => {
    const storage = createMemoryStorage();
    const repository = new SampleSavedRepository(storage);
    await Promise.all([
      repository.update(current => ({ ...current, readingIds: ['daily-test'] })),
      repository.update(current => ({ ...current, dayIds: ['day-test'] })),
    ]);
    const reloaded = await new SampleSavedRepository(storage).getSaved();
    expect(reloaded.readingIds).toEqual(['daily-test']);
    expect(reloaded.dayIds).toEqual(['day-test']);
  });
  it('persists reading position and other collections, even when emptied', async () => {
    const storage = createMemoryStorage();
    const repository = new SampleSavedRepository(storage);
    await repository.update(current => ({ ...current, readingPosition: null, churches: [], prayers: [], recentHistory: [] }));
    const restored = await new SampleSavedRepository(storage).getSaved();
    expect(restored.readingPosition).toBeNull();
    expect(restored.churches).toEqual([]);
    expect(restored.prayers).toEqual([]);
    expect(restored.recentHistory).toEqual([]);
  });
});
