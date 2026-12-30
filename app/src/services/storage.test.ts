import { describe, expect, it } from '@jest/globals';
import { createMemoryStorage } from './storage';

describe('memory storage', () => {
  it('reads, writes, and removes values', async () => {
    const storage = createMemoryStorage();
    expect(await storage.getItem('language')).toBeNull();
    await storage.setItem('language', 'vi');
    expect(await storage.getItem('language')).toBe('vi');
    await storage.removeItem('language');
    expect(await storage.getItem('language')).toBeNull();
  });

  it('accepts initial values', async () => {
    const storage = createMemoryStorage({ language: 'en', textSize: 'medium' });
    expect(await storage.getItem('language')).toBe('en');
    expect(await storage.getItem('textSize')).toBe('medium');
  });
});
