/// <reference types="node" />
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { JournalRepository } from './journal-repository';
import type { JournalConnection, JournalSqlSession } from '../../services/journal-sqlite';
import type { JournalVisitDraft } from '../contracts/journal';
import { isJournalPhotoFile } from '../../logic/journal-path';

/** Real SQLite storage in the local test process, without a native app build. */
function open(database = ':memory:'): JournalConnection {
  const sqlite = new DatabaseSync(database);
  const session: JournalSqlSession = {
    async exec(sql) { sqlite.exec(sql); },
    async first<T>(sql: string, ...params: (string | number | null)[]) {
      return (sqlite.prepare(sql).get(...params) ?? null) as T | null;
    },
    async all<T>(sql: string, ...params: (string | number | null)[]) {
      return sqlite.prepare(sql).all(...params) as T[];
    },
    async run(sql, ...params) { return { changes: Number(sqlite.prepare(sql).run(...params).changes) }; },
  };
  return {
    ...session,
    async transaction(task) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const result = await task(session);
        sqlite.exec('COMMIT');
        return result;
      } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
    },
    async close() { sqlite.close(); },
  };
}

const first = { id: 'visit-a', churchId: 'church-a', visitedOn: '2027-01-02', note: null, photoFile: null } satisfies JournalVisitDraft;
const initialTime = new Date('2027-01-02T00:00:00.000Z');
const secondTime = new Date('2027-01-03T00:00:00.000Z');
const opened: JournalConnection[] = [];
async function repository(db = open(), clock = () => initialTime) {
  opened.push(db);
  return JournalRepository.initialize(db, clock);
}
afterEach(async () => { for (const db of opened.splice(0)) await db.close(); });

describe('local church visits', () => {
  it('restricts queries to a single church and sorts by civil date, independently of creation time', async () => {
    const repo = await repository();
    await Promise.all([
      repo.save(first), repo.save({ ...first, id: 'visit-b', visitedOn: '2027-01-01' }),
      repo.save({ ...first, id: 'visit-other', churchId: 'church-b' }),
      repo.save({ ...first, id: 'visit-c', visitedOn: '2027-01-03' }),
    ]);
    expect((await repo.listChurch('church-a')).map(v => v.id)).toEqual(['visit-c', 'visit-a', 'visit-b']);
    expect((await repo.listChurch('church-b')).map(v => v.id)).toEqual(['visit-other']);
    expect(await repo.getVisit('church-b', 'visit-a')).toBeNull();
    expect(await repo.remove('church-b', 'visit-a')).toBe(false);
    await expect(repo.save({ ...first, churchId: 'church-b' })).rejects.toThrow('visit-church-mismatch');
  });

  it('preserves creation time, uses explicit null removal, and stores private note text as parameterized data', async () => {
    let time = initialTime;
    const repo = await repository(open(), () => time);
    const note = "Ghé thăm; DROP TABLE visits; --";
    expect((await repo.save({ ...first, note, photoFile: 'photos/entry-a.jpg' })).note).toBe(note);
    time = secondTime;
    const edited = await repo.save({ ...first, visitedOn: '2027-01-03', note: null, photoFile: null });
    expect(edited).toMatchObject({ createdAt: initialTime.toISOString(), updatedAt: secondTime.toISOString(), visitedOn: '2027-01-03' });
    expect(edited.note).toBeUndefined();
    expect(edited.photoFile).toBeUndefined();
  });

  it('rolls back a rejected conflicting photo edit and retires photo files only on committed replacement/deletion', async () => {
    const repo = await repository();
    await repo.save({ ...first, photoFile: 'photos/entry-a.jpg' });
    await repo.save({ ...first, id: 'visit-b', photoFile: 'photos/entry-b.jpg' });
    const removeLocal = jest.fn(async (_path: string) => undefined);
    await expect(repo.save({ ...first, photoFile: 'photos/entry-b.jpg' })).rejects.toThrow();
    expect((await repo.getVisit(first.churchId, first.id))?.photoFile).toBe('photos/entry-a.jpg');
    expect(await repo.cleanupPhotos(removeLocal)).toBe(0);
    expect(removeLocal).not.toHaveBeenCalled();
    await repo.save({ ...first, photoFile: 'photos/entry-c.jpg' });
    expect(await repo.remove(first.churchId, first.id)).toBe(true);
    expect(await repo.remove(first.churchId, first.id)).toBe(false);
    const denied = jest.fn(async () => { throw new Error('disk-failure'); });
    await expect(repo.cleanupPhotos(denied)).rejects.toThrow('disk-failure');
    expect(await repo.cleanupPhotos(removeLocal)).toBe(2);
    expect(removeLocal.mock.calls).toEqual([['photos/entry-a.jpg'], ['photos/entry-c.jpg']]);
    expect(await repo.cleanupPhotos(removeLocal)).toBe(0);
    await expect(repo.save({ ...first, photoFile: 'photos/entry-a.jpg' })).rejects.toThrow('retired-journal-photo');
  });

  it('rolls back both update and delete if the photo retirement operation fails after the row change', async () => {
    const db = open();
    const repo = await repository(db);
    await repo.save({ ...first, photoFile: 'photos/entry-a.jpg' });
    await db.exec("CREATE TRIGGER reject_retirement BEFORE INSERT ON photo_cleanup BEGIN SELECT RAISE(ABORT, 'retire-failed'); END");
    await expect(repo.save({ ...first, photoFile: 'photos/entry-b.jpg' })).rejects.toThrow('retire-failed');
    await expect(repo.remove(first.churchId, first.id)).rejects.toThrow('retire-failed');
    expect((await repo.getVisit(first.churchId, first.id))?.photoFile).toBe('photos/entry-a.jpg');
    const removeLocal = jest.fn(async (_path: string) => undefined);
    expect(await repo.cleanupPhotos(removeLocal)).toBe(0);
    await db.exec('DROP TRIGGER reject_retirement');
    expect(await repo.remove(first.churchId, first.id)).toBe(true);
    expect(await repo.cleanupPhotos(removeLocal)).toBe(1);
  });

  it('rejects path traversal, URLs, percent encodings, non-JPEGs, and invalid dates without storing them', async () => {
    const repo = await repository();
    for (const photoFile of ['file:///tmp/a.jpg', 'photos/../../a.jpg', 'photos/%2e%2e.jpg', 'https://x/a.jpg', '/photos/a.jpg', 'photos/a.png', 'photos/a\\b.jpg', 'photos/.jpg', 'photos/a.jpg\n']) {
      expect(isJournalPhotoFile(photoFile)).toBe(false);
      expect(() => repo.save({ ...first, photoFile })).toThrow('invalid-journal-photo');
    }
    expect(() => repo.save({ ...first, visitedOn: '2027-02-29' })).toThrow('invalid-visit-date');
    expect(() => repo.save({ ...first, churchId: '../notes' })).toThrow('invalid-journal-id');
    expect(() => repo.save({ ...first, churchId: 'church-a\n' })).toThrow('invalid-journal-id');
    expect(() => repo.save({ ...first, visitedOn: '2027-01-02\n' })).toThrow('invalid-visit-date');
    expect(await repo.listChurch(first.churchId)).toEqual([]);
  });

  it('reopens a dedicated journal.db with committed visits, without editing a note store', async () => {
    const folder = mkdtempSync(join(tmpdir(), 'ngay-moi-journal-tests-'));
    const database = join(folder, 'journal.db');
    try {
      const notes = new DatabaseSync(join(folder, 'notes.db'));
      notes.exec("CREATE TABLE notes(body TEXT); INSERT INTO notes VALUES ('untouched')");
      const firstDb = open(database);
      const before = await JournalRepository.initialize(firstDb);
      await before.save(first); await before.close();
      const secondDb = open(database);
      const after = await JournalRepository.initialize(secondDb);
      expect(await after.getVisit(first.churchId, first.id)).toMatchObject({ ...first, note: undefined, photoFile: undefined });
      await after.close();
      expect(notes.prepare('SELECT body FROM notes').get()).toMatchObject({ body: 'untouched' });
      notes.close();
    } finally { rmSync(folder, { recursive: true, force: true }); }
  });

  it('fails closed on a newer database schema', async () => {
    const db = open(); opened.push(db);
    await db.exec('PRAGMA user_version = 2');
    await expect(JournalRepository.initialize(db)).rejects.toThrow('unsupported-journal-schema');
  });
});
