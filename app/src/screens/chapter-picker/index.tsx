import { router, useLocalSearchParams } from 'expo-router';
import { useBibleBooks } from '@/data/hooks/use-bible';
import { useSaved } from '@/data/hooks/use-saved';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { ChapterGrid } from '@/components/chapter-grid';
import { Empty } from '@/components/empty';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';
import { Button } from '@/primitives/button';
import { Spinner } from '@/primitives/spinner';
import { SmallText } from '@/primitives/small-text';

export default function ChapterPickerScreen() {
  const { book: id } = useLocalSearchParams<{ book: string }>();
  const { common, bible, chapterPicker } = useWords();
  const catalog = useBibleBooks();
  const saved = useSaved();
  const book = catalog.data?.items.find(item => item.id === id);
  const position = saved.data?.readingPosition;
  const current = position?.bookId === id ? position.chapter : undefined;
  const back = () => router.canGoBack() ? router.back() : router.replace('/bible');
  const open = (chapter: number) => router.push({ pathname: '/bible/[book]/[chapter]', params: { book: id, chapter: String(chapter) } });
  return <PageFrame>
    <TopBar insetByParent backLabel={common.back} onBack={back} />
    {catalog.status === 'loading' ? <Spinner /> : !book ?
      <Empty icon="book-open" title={chapterPicker.bookNotFound} actionLabel={common.back} onAction={back} /> :
      <Stack fill>
        <ScrollList variant="reading" bottomInset="none" data={[book]} renderItem={item => <Stack gap="s20">
        <Stack direction="row" align="baseline" gap="s4" stackAtLargeText>
          <AppText type="title" role="header">{item.nameVi}</AppText>
          <AppText type="title" tone="textQuiet" label={bible.chaptersVoice(item.chapters)}>{item.chapters}</AppText>
          <SmallText size="label">{chapterPicker.chapterUnit(item.chapters)}</SmallText>
        </Stack>
        <ChapterGrid chapters={Array.from({ length: item.chapters }, (_, index) => index + 1)} current={current}
          onChoose={open} labelFor={chapterPicker.readChapter} />
      </Stack>} />
      {current !== undefined && <Stack padY="s8"><Button label={chapterPicker.continueChapter(current)} onPress={() => open(current)} /></Stack>}
      </Stack>}
  </PageFrame>;
}
