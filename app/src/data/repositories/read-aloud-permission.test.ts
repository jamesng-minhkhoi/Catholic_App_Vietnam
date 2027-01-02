import { describe, expect, it } from '@jest/globals';
import { canReadAloud, canReadAloudDevelopmentFixture } from './read-aloud-permission';
import { SampleSourcesRepository } from './sources-repository';

const source = { id: 'licensed-book', sample: false, group: 'content' as const, rightsCleared: true, readAloudAllowed: true };
const request = { textAvailable: true, textIsSample: false, sourceId: source.id, source };

describe('read aloud rights', () => {
  it('normalizes all current source rows to explicit denial', async () => {
    const data = await new SampleSourcesRepository(true).getData();
    expect(data.items.every(item => item.readAloudAllowed === false)).toBe(true);
    expect((await new SampleSourcesRepository().getById('source-bible-sample'))?.readAloudAllowed).toBe(false);
  });
  it('allows only matching, licensed content text and explicit read aloud permission', () => {
    expect(canReadAloud(request)).toBe(true);
    expect(canReadAloud({ ...request, textAvailable: false })).toBe(false);
    expect(canReadAloud({ ...request, textIsSample: true })).toBe(false);
    expect(canReadAloud({ ...request, sourceId: 'wrong' })).toBe(false);
    expect(canReadAloud({ ...request, source: null })).toBe(false);
    expect(canReadAloud({ ...request, source: { ...source, sample: true } })).toBe(false);
    expect(canReadAloud({ ...request, source: { ...source, group: 'media_and_type' } })).toBe(false);
    expect(canReadAloud({ ...request, source: { ...source, rightsCleared: false } })).toBe(false);
    expect(canReadAloud({ ...request, source: { ...source, readAloudAllowed: false } })).toBe(false);
  });
  it('allows explicit dev fixture only with the actual fixture identity, never production or real material', () => {
    const fixture = { ...request, sourceId: 'source-bible-sample', textIsSample: true,
      source: { ...source, id: 'source-bible-sample', sample: true, rightsCleared: false, readAloudAllowed: false } };
    expect(canReadAloud(fixture)).toBe(false);
    expect(canReadAloudDevelopmentFixture(fixture, false)).toBe(false);
    expect(canReadAloudDevelopmentFixture(fixture, true)).toBe(__DEV__);
    expect(canReadAloudDevelopmentFixture({ ...fixture, textIsSample: false }, true)).toBe(false);
    expect(canReadAloudDevelopmentFixture(request, true)).toBe(false);
  });
});
