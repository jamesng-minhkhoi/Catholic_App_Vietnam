import { router, useLocalSearchParams } from 'expo-router';
import { useNoteEditor } from '@/data/hooks/use-notes';
import { useWords } from '@/i18n/use-words';
import { SheetHeader } from '@/components/sheet-header';
import { Sheet } from '@/primitives/sheet';
import { Stack } from '@/primitives/stack';
import { AppText } from '@/primitives/app-text';
import { LongTextField } from '@/primitives/long-text-field';
import { Spinner } from '@/primitives/spinner';
import { Empty } from '@/components/empty';

export default function NoteScreen() {
  const { id, book, chapter, verse, reference } = useLocalSearchParams<{ id: string; book?: string; chapter?: string; verse?: string; reference?: string }>();
  const { common, note } = useWords();
  const draft = book && chapter && verse && reference ? { bookId: book, chapter: Number(chapter), verseRange: verse, referenceVi: reference } : undefined;
  const editor = useNoteEditor(id, draft);
  async function close() { if (await editor.settle()) router.back(); }
  return <Sheet size="tall" material="solid"><Stack fill gap="s12">
    <SheetHeader title={note.title} closeLabel={common.close} onClose={close} commitLabel={common.done} onCommit={close} />
    {editor.status === 'loading' ? <Spinner /> : !editor.reference ? <Empty icon="note" title={common.notFound} /> : <>
      <AppText>{editor.reference}</AppText>
      <LongTextField value={editor.body} onChangeText={editor.edit} placeholder={note.placeholder} error={editor.failed ? note.saveError : undefined} />
      <AppText tone="textQuiet">{note.autoSave}</AppText>
    </>}
  </Stack></Sheet>;
}
