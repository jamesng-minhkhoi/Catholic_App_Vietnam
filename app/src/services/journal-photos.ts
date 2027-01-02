import { Directory, File, Paths } from 'expo-file-system';
import { launchCameraAsync, launchImageLibraryAsync, requestCameraPermissionsAsync } from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { cleanJournalJpeg } from '@/logic/journal-jpeg';
import { isJournalPhotoFile, assertJournalId } from '@/logic/journal-path';
import { journalDirectory, prepareJournalDirectory } from './journal-privacy';

const MAX_PHOTO_SIDE = 2048;
const decodeBounds = (pixelLimit: number) => ({ maxWidth: pixelLimit, maxHeight: pixelLimit });
function localPhoto(relative: string) {
  if (!isJournalPhotoFile(relative)) throw new Error('invalid-journal-photo');
  return new File(journalDirectory(), 'photos', relative.slice('photos/'.length));
}
export function journalPhotoUri(relative: string) { return localPhoto(relative).uri; }
export async function removeJournalPhoto(relative: string) {
  const file = localPhoto(relative);
  if (file.exists) file.delete();
}
function removePickerTemp(uri?: string) {
  if (!uri) return;
  const cache = Paths.cache.uri.endsWith('/') ? Paths.cache.uri : `${Paths.cache.uri}/`;
  // Never delete a library original, content URI or outside file. Require cache containment.
  const normalized = new URL(uri).href;
  if (!normalized.startsWith(cache) || normalized.includes('%2f') || normalized.includes('%2F') || normalized.includes('%5c') || normalized.includes('%5C')) return;
  const file = new File(normalized);
  if (file.exists) file.delete();
}

/** Explicit photo-only system picker or camera action; never request broad media or microphone access. */
export async function pickJournalPhoto(id: string, mode: 'library' | 'camera' = 'library'): Promise<string | null> {
  assertJournalId(id);
  const root = await prepareJournalDirectory();
  const options = { mediaTypes: ['images'] as ['images'], allowsMultipleSelection: false, allowsEditing: false, exif: false, base64: false, quality: 1 };
  if (mode === 'camera' && !(await requestCameraPermissionsAsync()).granted) throw new Error('journal-camera-denied');
  const selected = await (mode === 'camera' ? launchCameraAsync(options) : launchImageLibraryAsync(options));
  if (selected.canceled) return null;
  const input = selected.assets[0];
  if (!input) return null;
  return encodePickedPhoto(input.uri, id, root);
}

async function storeEncodedPhoto(id: string, root: Directory, source: string) {
  const folder = new Directory(root, 'photos');
  folder.create({ intermediates: true, idempotent: true });
  const relative = `photos/${id}.jpg`;
  const destination = localPhoto(relative);
  const staged = localPhoto(`photos/staged-${id}.jpg`);
  if (destination.exists || staged.exists) throw new Error('journal-photo-already-exists');
  const bytes = cleanJournalJpeg(await new File(source).bytes());
  staged.create();
  try {
    staged.write(bytes);
    await staged.move(destination);
  } catch (error) {
    if (staged.exists) staged.delete();
    throw error;
  }
  return relative;
}
function cleanupTempPair(original: string, encoded?: string) {
  try { removePickerTemp(encoded); } finally { if (original !== encoded) removePickerTemp(original); }
}
async function encodePickedPhoto(uri: string, id: string, root: Directory) {
  let intermediate: string | undefined;
  let saved: string | undefined;
  try {
    // Native decoder normalizes the source orientation and bounds memory while decoding.
    const context = ImageManipulator.manipulate(uri, decodeBounds(MAX_PHOTO_SIDE));
    const image = await context.renderAsync();
    const maxSide = Math.max(image.width, image.height);
    if (!Number.isFinite(maxSide) || maxSide <= 0 || maxSide > MAX_PHOTO_SIDE) throw new Error('journal-photo-dimensions');
    const encoded = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.85, base64: false });
    intermediate = encoded.uri;
    saved = await storeEncodedPhoto(id, root, intermediate);
    return saved;
  } finally {
    try { cleanupTempPair(uri, intermediate); }
    catch (error) { if (saved) await removeJournalPhoto(saved); throw error; }
  }
}
