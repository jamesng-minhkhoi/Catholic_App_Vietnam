import { router, useLocalSearchParams } from 'expo-router';
import { useBibleBooks, useBibleChapter } from '@/data/hooks/use-bible';
import { usePreferences } from '@/data/hooks/use-preferences';
import { useBibleMark, useSaved } from '@/data/hooks/use-saved';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { ChapterNav } from '@/components/chapter-nav';
import { ReadingText } from '@/components/reading-text';
import { Empty } from '@/components/empty';
import { Row } from '@/components/row';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';
import { AppText } from '@/primitives/app-text';

function validChapter(total: number | undefined, chapter: number) {
  return total !== undefined && Number.isInteger(chapter) && chapter >= 1 && chapter <= total;
}

export default function BibleReaderScreen() {
  const { book, chapter: raw, verse } = useLocalSearchParams<{ book: string; chapter: string; verse?: string }>();
  const chapter = Number(raw);
  const { common, bibleReader, chapterPicker, textSize, e1 } = useWords();
  const { textStep } = usePreferences();
  const catalog = useBibleBooks();
  const result = useBibleChapter(book, chapter);
  const metadata = catalog.data?.items.find(item => item.id === book);
  const data = result.data;
  const bookmark = useBibleMark(book, chapter, 'chapter', metadata ? `${metadata.nameVi} ${chapter}` : '');
  const saved = useSaved();
  const select = (value: number) => router.replace({ pathname: '/bible/[book]/[chapter]', params: { book, chapter: String(value) } });
  const back = () => router.canGoBack() ? router.back() : router.replace('/bible');
  function openVerse(number: number) {
    if (!metadata) return;
    router.push({ pathname: '/verse-actions', params: { book, chapter: String(chapter), verse: String(number), reference: `${metadata.nameVi} ${chapter},${number}` } });
  }
  const bar = <TopBar insetByParent backLabel={common.back} onBack={back} reader={{ fontLabel: textSize.title,
    fontGlyph: e1.previewGlyph, onFont: () => router.push('/text-settings'), saveLabel: common.save,
    savedLabel: common.saved, selected: bookmark.saved, disabled: bookmark.busy || !metadata, onSave: () => bookmark.toggle('bookmark', common.saved) }} />;
  return <PageFrame variant="reading">
    {bar}
    {result.status === 'loading' || catalog.status === 'loading' ? <Spinner /> : !metadata || !validChapter(metadata.chapters, chapter) ?
      <Empty icon="book-open" title={bibleReader.chapterNotInEdition} actionLabel={common.back} onAction={back} /> :
      <ScrollList variant="reading" bottomInset="none" data={[chapter]} renderItem={() => <Stack gap="s20">
        {bookmark.failed && <AppText>{common.actionFailed}</AppText>}
        <ReadingText textStep={textStep} heading={metadata.nameVi} reference={bibleReader.chapter(chapter)}
          missingText={common.unlicensedText} onChoose={openVerse} onMark={openVerse} verses={data?.textAvailable ? data.verses.map(item => ({ ...item,
            marked: saved.data?.bible.some(entry => entry.kind === 'highlight' && entry.bookId === book && entry.chapter === chapter && entry.verseRange === String(item.number)), chosen: String(item.number) === verse })) : []} />
        {data && <Group><Row icon="info" label={common.sourceText} onPress={() => router.push({ pathname: '/source/[id]', params: { id: data.sourceId } })} /></Group>}
        <ChapterNav title={bibleReader.chapter(chapter)} previousLabel={chapterPicker.readChapter(chapter - 1)}
          nextLabel={chapterPicker.readChapter(chapter + 1)} atFirst={chapter <= 1} atLast={chapter >= metadata.chapters}
          onPrevious={() => select(chapter - 1)} onNext={() => select(chapter + 1)} />
        <Row label={bibleReader.switchChapter} onPress={() => router.replace({ pathname: '/bible/[book]', params: { book } })} />
      </Stack>} />}
  </PageFrame>;
}
