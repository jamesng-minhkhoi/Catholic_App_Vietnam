import type { SQLiteDatabase } from 'expo-sqlite';
import { Directory, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

export const JOURNAL_DATABASE_NAME = 'journal.db';

export type JournalSqlSession = {
  exec(sql: string): Promise<void>;
  first<T>(sql: string, ...params: (string | number | null)[]): Promise<T | null>;
  all<T>(sql: string, ...params: (string | number | null)[]): Promise<T[]>;
  run(sql: string, ...params: (string | number | null)[]): Promise<{ changes: number }>;
};

export type JournalConnection = JournalSqlSession & {
  transaction<T>(task: (transaction: JournalSqlSession) => Promise<T>): Promise<T>;
  close(): Promise<void>;
};

type SqliteSession = Pick<SQLiteDatabase, 'execAsync' | 'getFirstAsync' | 'getAllAsync' | 'runAsync'>;

function session(db: SqliteSession): JournalSqlSession {
  return {
    exec: sql => db.execAsync(sql),
    first: (sql, ...params) => db.getFirstAsync(sql, ...params),
    all: (sql, ...params) => db.getAllAsync(sql, ...params),
    run: (sql, ...params) => db.runAsync(sql, ...params),
  };
}

function connection(db: SQLiteDatabase): JournalConnection {
  return {
    ...session(db),
    async transaction<T>(task: (transaction: JournalSqlSession) => Promise<T>) {
      let value!: T;
      await db.withExclusiveTransactionAsync(async transaction => { value = await task(session(transaction)); });
      return value;
    },
    close: () => db.closeAsync(),
  };
}

/** Future native boundary must set and verify backup exclusions before this is called.
 * Unsupported/unverified platforms fail closed; no directory or DB is created by default.
 * No caller is wired until native privacy + photo sanitization QA passes. */
type OpenNativeDatabase = typeof import('expo-sqlite').openDatabaseAsync;
const lazyOpen: OpenNativeDatabase = async (...args) => (await import('expo-sqlite')).openDatabaseAsync(...args);
export async function openProtectedJournalDatabase(verifyNativeBackupExclusion: (journalUri: string) => Promise<boolean>, openDatabaseAsync: OpenNativeDatabase = lazyOpen): Promise<JournalConnection> {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') throw new Error('journal-platform-unsupported');
  const root = new Directory(Paths.document, 'journal');
  if (!root.exists || await verifyNativeBackupExclusion(root.uri) !== true) throw new Error('journal-backup-protection-unverified');
  return connection(await openDatabaseAsync(JOURNAL_DATABASE_NAME, {}, root.uri));
}
