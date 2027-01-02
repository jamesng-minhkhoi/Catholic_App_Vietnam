import { useReadAloud } from '@/data/hooks/use-read-aloud';
import { ReadAloudStart } from '@/components/read-aloud-start';
import { ReadAloudPlayer } from '@/components/read-aloud-player';
import { router, useLocalSearchParams } from 'expo-router';
import { usePrayerBookmark } from '@/data/hooks/use-saved-items';
import { usePrayer } from '@/data/hooks/use-prayers';
import { usePreferences } from '@/data/hooks/use-preferences';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Row } from '@/components/row';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { ScrollList } from '@/primitives/scroll-list';
import { Stack } from '@/primitives/stack';
import { AppText } from '@/primitives/app-text';
import { Spinner } from '@/primitives/spinner';
import { Empty } from '@/components/empty';

export default function PrayerReaderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { common, prayerReader, textSize, e1, readAloud } = useWords();
  const { textStep } = usePreferences();
  const { data, status } = usePrayer(id);
  const bookmark = usePrayerBookmark(data);
  const speech = useReadAloud(data?.sourceId, Boolean(data?.textAvailable && data.blocks.length), data?.sample === true,
    id, (data?.blocks ?? []).map((b, i) => ({ label: b.speaker ?? readAloud.paragraph(i + 1), text: [b.speaker, b.text].filter(Boolean).join('. ') })));
  const back = () => router.canGoBack() ? router.back() : router.replace('/prayers');
  return <PageFrame variant="reading">
    <TopBar insetByParent backLabel={common.back} onBack={back} reader={{ fontLabel: textSize.title, fontGlyph: e1.previewGlyph, onFont: () => router.push('/text-settings'),
      saveLabel: common.save, savedLabel: common.saved, selected: bookmark.selected, disabled: bookmark.disabled, onSave: bookmark.toggle }} />
    {status === 'loading' ? <Spinner /> : !data ? <Empty icon="book-open" title={prayerReader.prayerNotFound} actionLabel={common.back} onAction={back} /> :
      <Stack fill><ScrollList variant="reading" bottomInset="none" floatingFooter={<ReadAloudPlayer session={speech} words={readAloud} />} showFloatingFooter={speech.active} data={[data]} renderItem={prayer => <Stack gap="s20">
        <Stack gap="s4"><AppText type="title" role="header">{prayer.titleVi}</AppText>
        <AppText type="title" tone="textQuiet">{prayer.collectionVi}</AppText></Stack>
        <ReadAloudStart session={speech} words={readAloud} />
        {bookmark.failed && <AppText>{common.actionFailed}</AppText>}
        {prayer.textAvailable ? prayer.blocks.map((block, index) => <Stack key={index} gap="s4">
          {block.speaker && <AppText tone="textQuiet">{block.speaker}</AppText>}
          <AppText type="reading" textStep={textStep}>{block.text}</AppText>
        </Stack>) : <AppText type="reading" textStep={textStep}>{common.unlicensedPrayer}</AppText>}
        <Group><Row icon="info" label={common.sourceText} onPress={() => router.push({ pathname: '/source/[id]', params: { id: prayer.sourceId } })} /></Group>
      </Stack>} /></Stack>}
  </PageFrame>;
}
