import type { JournalVisit, JournalVisitDraft } from '../contracts/journal';
import { assertJournalId, assertJournalVisitDate, isJournalPhotoFile } from '../../logic/journal-path';
import type { JournalConnection, JournalSqlSession } from '../../services/journal-sqlite';
import { initializeJournal } from './journal-schema';

type Row = { id: string; church_id: string; visited_on: string; note: string | null; photo_file: string | null; created_at: string; updated_at: string };

function mapRow(row: Row): JournalVisit {
  const { id, church_id, visited_on, note, photo_file, created_at, updated_at } = row;
  assertJournalId(id); assertJournalId(church_id); assertJournalVisitDate(visited_on);
  if (photo_file !== null && !isJournalPhotoFile(photo_file)) throw new Error('invalid-stored-journal-photo');
  return { id, churchId: church_id, visitedOn: visited_on, note: note ?? undefined, photoFile: photo_file ?? undefined, createdAt: created_at, updatedAt: updated_at };
}

function validateDraft(draft: JournalVisitDraft) {
  assertJournalId(draft.id); assertJournalId(draft.churchId); assertJournalVisitDate(draft.visitedOn);
  if (draft.note !== null && typeof draft.note !== 'string') throw new Error('invalid-visit-note');
  if (draft.photoFile !== null && !isJournalPhotoFile(draft.photoFile)) throw new Error('invalid-journal-photo');
}

async function priorVisit(txn: JournalSqlSession, id: string, church: string) {
  const row = await txn.first<Row>('SELECT * FROM visits WHERE id = ?', id);
  if (row && row.church_id !== church) throw new Error('visit-church-mismatch');
  return row;
}

async function retirePhoto(txn: JournalSqlSession, oldPhoto: string | null | undefined, newPhoto: string | null) {
  if (!oldPhoto || oldPhoto === newPhoto) return;
  if (!isJournalPhotoFile(oldPhoto)) throw new Error('invalid-stored-journal-photo');
  await txn.run('INSERT OR IGNORE INTO photo_cleanup(photo_file) VALUES (?)', oldPhoto);
}

/** Hidden from app provider until the native backup/EXIF/privacy gates pass. */
export class JournalRepository {
  private queue: Promise<unknown> = Promise.resolve();
  private constructor(private readonly db: JournalConnection, private readonly now: () => Date) {}

  static async initialize(db: JournalConnection, now = () => new Date()) {
    await initializeJournal(db);
    return new JournalRepository(db, now);
  }

  private serialize<T>(task: () => Promise<T>): Promise<T> {
    const result = this.queue.then(task);
    this.queue = result.catch(() => undefined);
    return result;
  }

  listChurch(churchId: string): Promise<readonly JournalVisit[]> {
    assertJournalId(churchId);
    return this.serialize(async () => (await this.db.all<Row>(
      'SELECT * FROM visits WHERE church_id = ? ORDER BY visited_on DESC, created_at DESC, id ASC', churchId)).map(mapRow));
  }

  getVisit(churchId: string, id: string): Promise<JournalVisit | null> {
    assertJournalId(churchId); assertJournalId(id);
    return this.serialize(async () => {
      const row = await this.db.first<Row>('SELECT * FROM visits WHERE church_id = ? AND id = ?', churchId, id);
      return row ? mapRow(row) : null;
    });
  }

  save(draft: JournalVisitDraft): Promise<JournalVisit> {
    validateDraft(draft);
    return this.serialize(() => this.db.transaction(async txn => {
      const old = await priorVisit(txn, draft.id, draft.churchId);
      if (draft.photoFile && await txn.first('SELECT photo_file FROM photo_cleanup WHERE photo_file = ?', draft.photoFile)) {
        throw new Error('retired-journal-photo');
      }
      const time = this.now().toISOString();
      const row: Row = { id: draft.id, church_id: draft.churchId, visited_on: draft.visitedOn, note: draft.note,
        photo_file: draft.photoFile, created_at: old?.created_at ?? time, updated_at: time };
      await txn.run(`INSERT INTO visits (id, church_id, visited_on, note, photo_file, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET visited_on=excluded.visited_on, note=excluded.note, photo_file=excluded.photo_file, updated_at=excluded.updated_at`,
      row.id, row.church_id, row.visited_on, row.note, row.photo_file, row.created_at, row.updated_at);
      await retirePhoto(txn, old?.photo_file, draft.photoFile);
      return mapRow(row);
    }));
  }

  remove(churchId: string, id: string): Promise<boolean> {
    assertJournalId(churchId); assertJournalId(id);
    return this.serialize(() => this.db.transaction(async txn => {
      const old = await txn.first<Row>('SELECT * FROM visits WHERE church_id = ? AND id = ?', churchId, id);
      if (!old) return false;
      await txn.run('DELETE FROM visits WHERE church_id = ? AND id = ?', churchId, id);
      await retirePhoto(txn, old.photo_file, null);
      return true;
    }));
  }

  /** The future sanitized local-photo service must treat missing files as success.
   * DB edit/delete and the retirement queue commit together; failure remains retryable. */
  cleanupPhotos(removeLocal: (relativePath: string) => Promise<void>): Promise<number> {
    return this.serialize(async () => {
      const queued = await this.db.all<{ photo_file: string }>('SELECT photo_file FROM photo_cleanup WHERE cleaned = 0 ORDER BY photo_file');
      let removed = 0;
      for (const { photo_file } of queued) {
        if (!isJournalPhotoFile(photo_file)) throw new Error('invalid-stored-journal-photo');
        await removeLocal(photo_file);
        await this.db.run('UPDATE photo_cleanup SET cleaned = 1 WHERE photo_file = ?', photo_file);
        removed++;
      }
      return removed;
    });
  }

  count(): Promise<number> {
    return this.serialize(async () => (await this.db.first<{ count: number }>('SELECT COUNT(*) AS count FROM visits'))?.count ?? 0);
  }

  /** Only the explicit private export action may request this snapshot. No browsing screen uses it. */
  snapshotForExport(): Promise<readonly JournalVisit[]> {
    return this.serialize(async () => (await this.db.all<Row>('SELECT * FROM visits ORDER BY church_id, visited_on DESC, id')).map(mapRow));
  }

  /** Offline crash recovery: local files not referenced by any committed visit are safe to remove. */
  attachedPhotoFiles(): Promise<ReadonlySet<string>> {
    return this.serialize(async () => new Set((await this.db.all<{ photo_file: string }>('SELECT photo_file FROM visits WHERE photo_file IS NOT NULL')).map(row => row.photo_file)));
  }

  close(): Promise<void> { return this.serialize(() => this.db.close()); }
}
