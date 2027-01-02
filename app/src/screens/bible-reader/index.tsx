import { useReadAloud } from '@/data/hooks/use-read-aloud';
import { ReadAloudStart } from '@/components/read-aloud-start';
import { ReadAloudPlayer } from '@/components/read-aloud-player';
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
import { SavedNotice } from '@/components/saved-notice';

function validChapter(total: number | undefined, chapter: number) {
  return total !== undefined && Number.isInteger(chapter) && chapter >= 1 && chapter <= total;
}

// Exact approved Y1 uses John 3:14–21. Artwork is independently public-domain and contextual.
function editorialFor(book: string, chapter: number, available: boolean,
  verse: { number: number; text: string } | undefined, words: ReturnType<typeof useWords>['bibleReader']) {
  if (!available || book !== 'gio-an' || chapter !== 3) return {};
  const initial: number = require('../../../assets/photos/approved-c4/reader-initial-n.jpg');
  const serpent: number = require('../../../assets/photos/approved-c4/bible-bronze-serpent.jpg');
  const light: number = require('../../../assets/photos/approved-c4/bible-creation-light.jpg');
  return {
    openingArt: verse?.number === 14 && verse.text.startsWith('N') ? { initial: 'N', source: initial } : undefined,
    illustrations: [
      { afterVerse: 15, source: serpent, aspect: 1074 / 922, label: words.serpentArtLabel, caption: words.serpentArtCaption },
      { afterVerse: 18, source: light, aspect: 1170 / 1144, label: words.lightArtLabel, caption: words.lightArtCaption },
    ],
  };
}

function useBibleSpeech(book: string, chapter: number, result: ReturnType<typeof useBibleReaderData>, words: ReturnType<typeof useWords>['readAloud']) {
  const { data, verses } = result;
  return useReadAloud(data?.sourceId, Boolean(data?.textAvailable && verses.length), data?.sample === true,
    book + '/' + chapter, verses.map(v => ({ label: words.verse(String(v.number)), text: v.text })));
}
export default function BibleReaderScreen() {
  const { book, chapter: raw, verse } = useLocalSearchParams<{ book: string; chapter: string; verse?: string }>();
  const chapter = Number(raw);
  const { common, bibleReader, chapterPicker, textSize, e1, readAloud } = useWords();
  const { textStep } = usePreferences();
  const result = useBibleReaderData(book, chapter, verse);
  const { metadata, data, bookmark, position, verses, loading, failed } = result;
  const speech = useBibleSpeech(book, chapter, result, readAloud);
  const { illustrations, openingArt } = editorialFor(book, chapter, Boolean(data?.textAvailable), verses[0], bibleReader);
  const select = (value: number) => router.replace({ pathname: '/bible/[book]/[chapter]', params: { book, chapter: String(value) } });
  const back = () => router.canGoBack() ? router.back() : router.replace('/bible');
  function openVerse(number: number) {
    speech.pause();
    if (!metadata) return;
    void position.record(number);
    router.push({ pathname: '/verse-actions', params: { book, chapter: String(chapter), verse: String(number), reference: `${metadata.nameVi} ${chapter},${number}` } });
  }
  const bar = <TopBar insetByParent backLabel={common.back} onBack={back} reader={{ fontLabel: textSize.title,
    fontGlyph: e1.previewGlyph, onFont: () => router.push('/text-settings'), saveLabel: common.save,
    savedLabel: common.saved, selected: bookmark.saved, disabled: bookmark.busy || !metadata, onSave: () => bookmark.toggle('bookmark', common.saved) }} />;
  return <PageFrame variant="reading" readerOrnament>
    {bar}
    {loading ? <Spinner /> : !metadata || !validChapter(metadata.chapters, chapter) ?
      <Empty icon="book-open" title={bibleReader.chapterNotInEdition} actionLabel={common.back} onAction={back} /> :
      <Stack fill>
        <Stack fill>
          <ScrollList variant="reading" bottomInset="textFade" data={[chapter]} renderItem={() => <Stack gap="s20">
        {failed && <AppText role="alert" live>{common.actionFailed}</AppText>}
        {data?.sample && verses.length > 0 && <SavedNotice icon="info" title={e1.sample} detail={common.unlicensedText} />}
        <ReadingText textStep={textStep} heading={`${metadata.nameVi} ${chapter}`} reference={verses.length ? bibleReader.versesFromTo(verses[0].number, verses[verses.length - 1].number) : undefined}
          afterHeading={<ReadAloudStart session={speech} words={readAloud} />} speakingIndex={speech.speakingIndex}
          illustrations={illustrations} openingArt={openingArt} markedLabel={bibleReader.highlighted} missingText={common.unlicensedText} onChoose={openVerse} onMark={openVerse} verses={verses} />
        {data && <Group><Row icon="info" label={common.sourceText} onPress={() => router.push({ pathname: '/source/[id]', params: { id: data.sourceId } })} /></Group>}
          </Stack>} />
          <SoftEdge variant="textFade" placement="bottom" />
        </Stack>
        <Stack padY="s8">{speech.active ? <ReadAloudPlayer session={speech} words={readAloud} /> : <ChapterNav title={bibleReader.chapter(chapter)} previousLabel={chapterPicker.readChapter(chapter - 1)}
          nextLabel={chapterPicker.readChapter(chapter + 1)} atFirst={chapter <= 1} atLast={chapter >= metadata.chapters}
          onPrevious={() => select(chapter - 1)} onNext={() => select(chapter + 1)} chooseLabel={bibleReader.switchChapter}
          onChoose={() => router.replace({ pathname: '/bible/[book]', params: { book } })} />}</Stack>
      </Stack>}
  </PageFrame>;
}
