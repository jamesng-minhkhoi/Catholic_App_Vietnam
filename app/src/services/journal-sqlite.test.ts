import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { openProtectedJournalDatabase } from './journal-sqlite';
import { openDatabaseAsync } from 'expo-sqlite';

let mockRootExists = true;
const mockDir = jest.fn((..._segments: unknown[]) => ({ uri: 'file:///app/Documents/journal/', exists: mockRootExists }));
jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('expo-file-system', () => ({ Directory: function (...segments: unknown[]) { return mockDir(...segments); }, Paths: { document: 'file:///app/Documents/' } }));
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: jest.fn() }));

beforeEach(() => { mockRootExists = true; jest.clearAllMocks(); });

describe('journal protected native database gate', () => {
  it('refuses an unverified backup destination without opening SQLite', async () => {
    const verify = jest.fn(async (_uri: string) => false);
    await expect(openProtectedJournalDatabase(verify)).rejects.toThrow('journal-backup-protection-unverified');
    expect(verify).toHaveBeenCalledWith('file:///app/Documents/journal/');
    expect(openDatabaseAsync).not.toHaveBeenCalled();
  });
  it('does not create or open a directory that has not been prepared by the native boundary', async () => {
    mockRootExists = false;
    const verify = jest.fn(async (_uri: string) => true);
    await expect(openProtectedJournalDatabase(verify)).rejects.toThrow('journal-backup-protection-unverified');
    expect(verify).not.toHaveBeenCalled();
    expect(openDatabaseAsync).not.toHaveBeenCalled();
  });
  it('opens only journal.db in the exact dedicated local directory after affirmative verification', async () => {
    const closeAsync = jest.fn(async () => undefined);
    jest.mocked(openDatabaseAsync).mockResolvedValue({ closeAsync } as unknown as Awaited<ReturnType<typeof openDatabaseAsync>>);
    const db = await openProtectedJournalDatabase(async () => true, openDatabaseAsync);
    expect(mockDir).toHaveBeenCalledWith('file:///app/Documents/', 'journal');
    expect(openDatabaseAsync).toHaveBeenCalledWith('journal.db', {}, 'file:///app/Documents/journal/');
    await db.close();
    expect(closeAsync).toHaveBeenCalledTimes(1);
  });
});
