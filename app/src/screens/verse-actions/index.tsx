import { router, useLocalSearchParams } from 'expo-router';
import { useBibleMark } from '@/data/hooks/use-saved';
import { useWords } from '@/i18n/use-words';
import { VerseActions } from '@/components/verse-actions';
import { Sheet } from '@/primitives/sheet';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { SheetHeader } from '@/components/sheet-header';

export default function VerseActionsScreen() {
  const { book, chapter, verse, reference } = useLocalSearchParams<{ book?: string; chapter?: string; verse?: string; reference?: string }>();
  const { common, bibleReader } = useWords();
  const marks = useBibleMark(book ?? '', Number(chapter), verse ?? '', reference ?? '');
  if (!book || !chapter || !verse || !reference) return <Sheet size="short" material="glass"><Stack gap="s12">
    <SheetHeader variant="glass" title={reference ?? common.sourceText} closeLabel={common.close} onClose={router.back} />
    <AppText>{bibleReader.copyNotAllowed}</AppText>
  </Stack></Sheet>;
  const noteId = ['note', book, chapter, verse].join('-');
  return <Stack gap="s8">
    <VerseActions reference={reference} closeLabel={bibleReader.deselect} onClose={router.back}
      copyLabel={bibleReader.copy} shareLabel={bibleReader.share} saveLabel={common.save} noteLabel={bibleReader.note} highlightLabel={bibleReader.highlight}
      copyDisabled saved={marks.saved} highlighted={marks.highlighted}
      onSave={() => marks.toggle('bookmark', common.saved)} onHighlight={() => marks.toggle('highlight', bibleReader.highlight)}
      onNote={() => router.replace({ pathname: '/note/[id]', params: { id: noteId, book, chapter, verse, reference } })} />
    {marks.failed && <AppText>{common.actionFailed}</AppText>}
  </Stack>;
}
