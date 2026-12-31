import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useReadingPart } from '@/data/hooks/use-reading';
import { useReadingBookmark } from '@/data/hooks/use-saved';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { ChipRow } from '@/components/chip-row';
import { ReadingText } from '@/components/reading-text';
import { Group } from '@/primitives/group';
import { Empty } from '@/components/empty';
import { Row } from '@/components/row';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { PageFrame } from '@/primitives/page-frame';
import { ScrollList } from '@/primitives/scroll-list';
import { SoftEdge } from '@/primitives/soft-edge';
import { Spinner } from '@/primitives/spinner';

function back() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function ReadingsScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { common, reading, textSize, e1 } = useWords();
  const [selected, select] = useState<string>();
  const { data, part, verses, status, chips } = useReadingPart(date, selected);
  const bookmark = useReadingBookmark(data?.id);
  const goBack = { insetByParent: true, backLabel: common.back, onBack: back };
  if (!part || !data) return (
    <PageFrame variant="reading">
      {status === 'loading' ? <><TopBar {...goBack} /><Spinner /></> : (
        <Stack padY="s20">
          <Empty icon="book-open" title={reading.readingNotFound} actionLabel={common.back} onAction={back} />
        </Stack>
      )}
    </PageFrame>
  );
  function openVerse(number: number) {
    const verse = verses.find(item => item.number === number);
    if (!part || !verse) return;
    router.push({ pathname: '/verse-actions', params: {
      date, part: part.id, reference: part.reference, verse: verse.marker ?? String(number),
    } });
  }
  return (
    <PageFrame variant="reading">
      <TopBar {...goBack} actions={[
        { key: textSize.title, label: textSize.title, icon: 'text-size', glyph: e1.previewGlyph, onPress: () => router.push('/text-settings') },
        { key: common.save, label: bookmark.selected ? common.saved : common.save,
          icon: bookmark.selected ? 'bookmark-solid' : 'bookmark', selected: bookmark.selected,
          disabled: bookmark.disabled, onPress: bookmark.toggle },
      ]} />
      {bookmark.failed && <AppText type="body">{common.actionFailed}</AppText>}
      <ChipRow reading items={chips} selectedKey={part.id} onChoose={select} fade />
      <Stack fill>
        <ScrollList key={part.id} variant="reading" bottomInset="textFade" data={[part]}
          renderItem={item => (
            <Stack padX="s4" gap="s20">
              <ReadingText heading={item.labelVi} reference={item.reference} dropCap={item.chapterDropCap ?? undefined}
                verses={verses} missingText={common.unlicensedText} onChoose={openVerse} onMark={openVerse} />
              <Group>
                <Row tall icon="info" label={verses.length ? common.sourceText : common.openSource}
                  onPress={() => router.push({ pathname: '/source/[id]', params: { id: data.sourceId } })} />
              </Group>
            </Stack>
          )} />
        <SoftEdge variant="textFade" placement="bottom" />
      </Stack>
    </PageFrame>
  );
}
