import { Directory, Paths } from 'expo-file-system';
import { requireOptionalNativeModule } from 'expo';

type JournalPrivacy = {
  secureDirectory(path: string): Promise<boolean>;
  isDirectoryProtected(path: string): Promise<boolean>;
};
export const journalDirectory = () => new Directory(Paths.document, 'journal');
function bridge(): JournalPrivacy {
  const result = requireOptionalNativeModule<JournalPrivacy>('JournalPrivacy');
  if (!result) throw new Error('journal-backup-protection-unverified');
  return result;
}
export async function prepareJournalDirectory() {
  const native = bridge();
  const root = journalDirectory();
  if (!root.exists) root.create({ intermediates: true, idempotent: true });
  if (await native.secureDirectory(root.uri) !== true || await native.isDirectoryProtected(root.uri) !== true) throw new Error('journal-backup-protection-unverified');
  return root;
}
export async function verifyJournalDirectory(uri: string) {
  const root = journalDirectory();
  return uri === root.uri && await bridge().isDirectoryProtected(uri) === true;
}
