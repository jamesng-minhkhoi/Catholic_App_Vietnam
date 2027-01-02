import type { JournalConnection } from '../../services/journal-sqlite';

const schema = `
  CREATE TABLE IF NOT EXISTS visits (
    id TEXT NOT NULL PRIMARY KEY,
    church_id TEXT NOT NULL,
    visited_on TEXT NOT NULL,
    note TEXT,
    photo_file TEXT UNIQUE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS visits_church_date ON visits(church_id, visited_on DESC, created_at DESC, id);
  CREATE TABLE IF NOT EXISTS photo_cleanup (
    photo_file TEXT NOT NULL PRIMARY KEY,
    cleaned INTEGER NOT NULL DEFAULT 0 CHECK(cleaned IN (0, 1))
  );
  PRAGMA user_version = 1;
`;

export async function initializeJournal(connection: JournalConnection) {
  await connection.transaction(async txn => {
    const version = await txn.first<{ user_version: number }>('PRAGMA user_version');
    if (version?.user_version === 0) await txn.exec(schema);
    else if (version?.user_version !== 1) throw new Error('unsupported-journal-schema');
  });
}
