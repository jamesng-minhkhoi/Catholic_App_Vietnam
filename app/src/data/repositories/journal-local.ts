import { clearJournalExports, shareJournalArchive } from '@/services/journal-export';
import { Directory, File } from 'expo-file-system';
import { createChanges } from '@/data/repositories/changes';
import { JournalRepository } from '@/data/repositories/journal-repository';
import type { JournalVisitDraft } from '@/data/contracts/journal';
import { isJournalPhotoFile } from '@/logic/journal-path';
import { journalDirectory, prepareJournalDirectory, verifyJournalDirectory } from '@/services/journal-privacy';
import { openProtectedJournalDatabase } from '@/services/journal-sqlite';
import { pickJournalPhoto, removeJournalPhoto, journalPhotoUri } from '@/services/journal-photos';

const changes = createChanges();
let repository: JournalRepository | undefined;
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(work: () => Promise<T>): Promise<T> {
  const result = queue.then(work); queue = result.catch(() => undefined); return result;
}
async function open() {
  if (repository) {
    if (!await verifyJournalDirectory(journalDirectory().uri)) throw new Error('journal-backup-protection-unverified');
    return repository;
  }
  const root = await prepareJournalDirectory();
  const connection = await openProtectedJournalDatabase(verifyJournalDirectory);
  try {
    const repo = await JournalRepository.initialize(connection);
    await repo.cleanupPhotos(removeJournalPhoto);
    const folder = new Directory(root, 'photos');
    if (folder.exists) {
      const kept = await repo.attachedPhotoFiles();
      for (const file of folder.list()) {
        const relative = `photos/${file.name}`;
        if (file instanceof File && isJournalPhotoFile(relative) && !kept.has(relative)) file.delete();
      }
    }
    repository = repo; return repo;
  } catch (error) { await connection.close(); throw error; }
}
export const journalService = {
  subscribe: changes.subscribe,
  pickPhoto: (id: string, mode: 'library' | 'camera') => serial(async () => { await open(); return pickJournalPhoto(id, mode); }),
  discardPhoto: (relative: string) => serial(() => removeJournalPhoto(relative)),
  listChurch: (church: string) => serial(async () => (await open()).listChurch(church)),
  getVisit: (church: string, id: string) => serial(async () => (await open()).getVisit(church, id)),
  count: () => serial(async () => (await open()).count()),
  save: (draft: JournalVisitDraft) => serial(async () => {
    const repo = await open();
    if (draft.photoFile && !new File(journalPhotoUri(draft.photoFile)).exists) throw new Error('journal-photo-missing');
    const result = await repo.save(draft);
    changes.notify();
    // Transaction committed; a retired-file cleanup failure is retryable on next open.
    try { await repo.cleanupPhotos(removeJournalPhoto); } catch { /* no private payload logs */ }
    return result;
  }),
  remove: (church: string, id: string) => serial(async () => {
    const repo = await open(); const removed = await repo.remove(church, id); changes.notify();
    try { await repo.cleanupPhotos(removeJournalPhoto); } catch { /* retry at next open */ }
    return removed;
  }),
  export: (title: string) => serial(async () => {
    const visits = await (await open()).snapshotForExport();
    if (!visits.length) return false;
    const photos = visits.flatMap(visit => visit.photoFile ? [visit.photoFile] : []);
    await shareJournalArchive(JSON.stringify({ schema: 'ngay-moi-journal.v1', visits }, null, 2), photos, title);
    return true;
  }),
  clear: () => serial(async () => {
    if (repository) { await repository.close(); repository = undefined; }
    clearJournalExports();
    const root = journalDirectory();
    if (root.exists) root.delete();
    changes.notify();
  }),
};
