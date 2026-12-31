import { describe, expect, it } from '@jest/globals';
import { SampleBibleChaptersRepository } from './bible-chapters-repository';

describe('Bible search using the sample pack', () => {
  const repository = new SampleBibleChaptersRepository();
  it('resolves Vietnamese abbreviations and accents to an exact verse', async () => {
    const hits = await repository.search('Ga 3,16');
    expect(hits.map(hit => hit.verse.id)).toEqual(['gio-an-3-16']);
  });
  it('resolves a range without inventing missing verses', async () => {
    const hits = await repository.search('Gio-an 3,14-16');
    expect(hits.map(hit => hit.verse.number)).toEqual([14, 15, 16]);
  });
  it('returns no fabricated data for a missing chapter or empty query', async () => {
    expect(await repository.search('Ga 99,1')).toEqual([]);
    expect(await repository.search('')).toEqual([]);
  });
});
