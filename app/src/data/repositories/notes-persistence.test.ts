import { describe, expect, it } from '@jest/globals';
import { SampleNotesRepository } from './notes-repository';
import { createMemoryStorage } from '../../services/storage';

describe('local note persistence', () => {
  it('serializes two writes and restores both in a new repository', async () => {
    const storage = createMemoryStorage();
    const repo = new SampleNotesRepository(storage);
    const [first, second] = await repo.list();
    await Promise.all([repo.save({ ...first, body: 'One' }), repo.save({ ...second, body: 'Two' })]);
    const reloaded = new SampleNotesRepository(storage);
    expect((await reloaded.getById(first.id))?.body).toBe('One');
    expect((await reloaded.getById(second.id))?.body).toBe('Two');
  });
});
