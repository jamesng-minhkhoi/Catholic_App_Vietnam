import { router, useLocalSearchParams } from 'expo-router';
import { useBibleReaderData } from '@/data/hooks/use-bible';
import { usePreferences } from '@/data/hooks/use-preferences';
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
import { SoftEdge } from '@/primitives/soft-edge';
import { AppText } from '@/primitives/app-text';

function validChapter(total: number | undefined, chapter: number) {
  return total !== undefined && Number.isInteger(chapter) && chapter >= 1 && chapter <= total;
}

export default function BibleReaderScreen() {
  const { book, chapter: raw, verse } = useLocalSearchParams<{ book: string; chapter: string; verse?: string }>();
  const chapter = Number(raw);
  const { common, bibleReader, chapterPicker, textSize, e1 } = useWords();
  const { textStep } = usePreferences();
  const { metadata, data, bookmark, position, verses, loading, failed } = useBibleReaderData(book, chapter, verse);
  const select = (value: number) => router.replace({ pathname: '/bible/[book]/[chapter]', params: { book, chapter: String(value) } });
  const back = () => router.canGoBack() ? router.back() : router.replace('/bible');
  function openVerse(number: number) {
    if (!metadata) return;
    void position.record(number);
    router.push({ pathname: '/verse-actions', params: { book, chapter: String(chapter), verse: String(number), reference: `${metadata.nameVi} ${chapter},${number}` } });
  }
  const bar = <TopBar windowPhoto insetByParent backLabel={common.back} onBack={back} reader={{ fontLabel: textSize.title,
    fontGlyph: e1.previewGlyph, onFont: () => router.push('/text-settings'), saveLabel: common.save,
    savedLabel: common.saved, selected: bookmark.saved, disabled: bookmark.busy || !metadata, onSave: () => bookmark.toggle('bookmark', common.saved) }} />;
  return <PageFrame variant="reading">
    {bar}
    {loading ? <Spinner /> : !metadata || !validChapter(metadata.chapters, chapter) ?
      <Empty icon="book-open" title={bibleReader.chapterNotInEdition} actionLabel={common.back} onAction={back} /> :
      <Stack fill>
        <Stack fill>
          <ScrollList variant="reading" bottomInset="textFade" data={[chapter]} renderItem={() => <Stack gap="s20">
        {failed && <AppText>{common.actionFailed}</AppText>}
        <ReadingText textStep={textStep} heading={`${metadata.nameVi} ${chapter}`} reference={verses.length ? bibleReader.versesFromTo(verses[0].number, verses[verses.length - 1].number) : undefined}
          missingText={common.unlicensedText} onChoose={openVerse} onMark={openVerse} verses={verses} />
        {data && <Group><Row icon="info" label={common.sourceText} onPress={() => router.push({ pathname: '/source/[id]', params: { id: data.sourceId } })} /></Group>}
          </Stack>} />
          <SoftEdge variant="textFade" placement="bottom" />
        </Stack>
        <Stack padY="s8"><ChapterNav title={bibleReader.chapter(chapter)} previousLabel={chapterPicker.readChapter(chapter - 1)}
          nextLabel={chapterPicker.readChapter(chapter + 1)} atFirst={chapter <= 1} atLast={chapter >= metadata.chapters}
          onPrevious={() => select(chapter - 1)} onNext={() => select(chapter + 1)} chooseLabel={bibleReader.switchChapter}
          onChoose={() => router.replace({ pathname: '/bible/[book]', params: { book } })} /></Stack>
      </Stack>}
  </PageFrame>;
}
