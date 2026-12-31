import { router, useLocalSearchParams } from 'expo-router';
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
  const { common, prayerReader, textSize, e1 } = useWords();
  const { textStep } = usePreferences();
  const { data, status } = usePrayer(id);
  const back = () => router.canGoBack() ? router.back() : router.replace('/prayers');
  return <PageFrame variant="reading">
    <TopBar insetByParent backLabel={common.back} onBack={back} actions={[
      { key: textSize.title, label: textSize.title, icon: 'text-size', glyph: e1.previewGlyph, onPress: () => router.push('/text-settings') },
    ]} />
    {status === 'loading' ? <Spinner /> : !data ? <Empty icon="book-open" title={prayerReader.prayerNotFound} actionLabel={common.back} onAction={back} /> :
      <ScrollList variant="reading" bottomInset="none" data={[data]} renderItem={prayer => <Stack gap="s20">
        <AppText type="title" role="header">{prayer.titleVi}</AppText>
        {prayer.textAvailable ? prayer.blocks.map((block, index) => <Stack key={index} gap="s4">
          {block.speaker && <AppText tone="textQuiet">{block.speaker}</AppText>}
          <AppText type="reading" textStep={textStep}>{block.text}</AppText>
        </Stack>) : <AppText type="reading" textStep={textStep}>{common.unlicensedPrayer}</AppText>}
        <Group><Row icon="info" label={common.sourceText} onPress={() => router.push({ pathname: '/source/[id]', params: { id: prayer.sourceId } })} /></Group>
      </Stack>} />}
  </PageFrame>;
}
