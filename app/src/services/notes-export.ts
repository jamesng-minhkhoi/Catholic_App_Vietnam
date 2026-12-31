import { Directory, File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

const exportDirectory = () => new Directory(Paths.cache, 'ngay-moi-note-exports');

export async function clearNoteExports() {
  const folder = exportDirectory();
  if (folder.exists) await folder.delete();
}

export async function shareNotes(payload: string, title: string) {
  if (!await isAvailableAsync()) throw new Error('share-unavailable');
  await clearNoteExports();
  const folder = exportDirectory();
  await folder.create();
  const file = new File(folder, 'ngay-moi-notes.json');
  await file.create();
  await file.write(payload);
  try {
    await shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: title });
  } catch (error) {
    await clearNoteExports();
    throw error;
  }
}
