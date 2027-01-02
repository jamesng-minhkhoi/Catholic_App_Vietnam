import { File, FileMode, Directory, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import { JournalZip } from '@/logic/journal-zip';
import { journalPhotoUri } from './journal-photos';

const exportDirectory = () => new Directory(Paths.cache, 'ngay-moi-journal-export');
export function clearJournalExports() { const directory = exportDirectory(); if (directory.exists) directory.delete(); }
/** The caller has explicitly accepted that a recipient gets an unencrypted private archive. */
export async function shareJournalArchive(json: string, photos: readonly string[], title: string) {
  if (!await isAvailableAsync()) throw new Error('journal-sharing-unavailable');
  clearJournalExports(); const directory = exportDirectory(); directory.create();
  const file = new File(directory, 'ngay-moi-journal.zip'); file.create();
  try {
    const handle = file.open(FileMode.ReadWrite);
    try {
      const zip = new JournalZip(bytes => handle.writeBytes(bytes));
      await zip.file('journal.json', new TextEncoder().encode(json));
      for (const relative of photos) await zip.file(relative, await new File(journalPhotoUri(relative)).bytes());
      await zip.finish();
    } finally { handle.close(); }
    await shareAsync(file.uri, { mimeType: 'application/zip', UTI: 'public.zip-archive', dialogTitle: title });
  } finally { clearJournalExports(); }
}
