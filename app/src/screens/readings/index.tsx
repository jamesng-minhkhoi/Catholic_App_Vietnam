import { useReadAloud } from '@/data/hooks/use-read-aloud';
import { ReadAloudStart } from '@/components/read-aloud-start';
import { ReadAloudPlayer } from '@/components/read-aloud-player';
import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { usePreferences } from '@/data/hooks/use-preferences';
import { useReadingPart } from '@/data/hooks/use-reading';
import { useReadingBookmark } from '@/data/hooks/use-saved';
import { useWords } from '@/i18n/use-words';
import { TopBar, type TopBarAction } from '@/components/top-bar';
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
import { GuideCoach, useGuideFlow } from '@/primitives/guide-coach';

function back() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

function guideFontAction(label: string, glyph: string, onPress: () => void): TopBarAction[] {
  return [{ key: 'font', label, icon: 'text-size', glyph, onPress, guideStep: 2 }];
}

function useReadingSpeech(date: string, result: ReturnType<typeof useReadingPart>, words: ReturnType<typeof useWords>['readAloud']) {
  const { data, part, verses } = result;
  return useReadAloud(data?.sourceId, Boolean(part?.textAvailable && verses.length), data?.sample === true,
    part?.id ?? date, verses.map(v => ({ label: words.verse(v.marker ?? String(v.number)), text: v.text })));
}
function readingNavigation(flow: ReturnType<typeof useGuideFlow>, backLabel: string) {
  const goBack = { insetByParent: true, backLabel, backGuideStep: 4 as const, onBack: () => {
    if (flow.step === 4) { flow.complete('back'); router.dismissTo('/'); }
    else { if (flow.step === 2) flow.dismiss(); back(); }
  } };
  const openFont = () => { flow.complete('font'); router.push('/text-settings'); };
  return { goBack, openFont };
}
export default function ReadingsScreen() {
  const { date, part: initial } = useLocalSearchParams<{ date: string; part?: string }>();
  const { textStep } = usePreferences();
  const { common, reading, textSize, e1, guide, bibleReader, readAloud } = useWords();
  const flow = useGuideFlow();
  const [selected, select] = useState(initial);
  const result = useReadingPart(date, selected);
  const { data, part, verses, status, chips } = result;
  const bookmark = useReadingBookmark(data?.id);
  const speech = useReadingSpeech(date, result, readAloud);
  const { goBack, openFont } = readingNavigation(flow, common.back);
  const guideNeedsReaderControls = flow.step === 2 || flow.step === 4;
  if (!part || !data) return (
    <PageFrame variant="reading">
      {status === 'loading' ? <><TopBar {...goBack} /><Spinner /></> : (
        <>
          {guideNeedsReaderControls && <TopBar {...goBack} actions={flow.step === 2 ? guideFontAction(textSize.title, e1.previewGlyph, openFont) : undefined} />}
          <Stack padY="s20"><Empty icon="book-open" title={reading.readingNotFound} actionLabel={guideNeedsReaderControls ? undefined : common.back} onAction={goBack.onBack} /></Stack>
        </>
      )}
      <GuideCoach scene="reading" words={guide} doneLabel={common.done} />
    </PageFrame>
  );
  function openVerse(number: number) {
    speech.pause();
    const verse = verses.find(item => item.number === number);
    if (!part || !verse) return;
    router.push({ pathname: '/verse-actions', params: {
      date, part: part.id, reference: part.reference, verse: verse.marker ?? String(number),
    } });
  }
  const bar = <TopBar {...goBack} reader={{ fontLabel: textSize.title, fontGlyph: e1.previewGlyph, fontGuideStep: 2, onFont: openFont,
        saveLabel: common.save, savedLabel: common.saved, selected: bookmark.selected, disabled: bookmark.disabled, onSave: bookmark.toggle }} />;
  return (
    <PageFrame variant="reading">
      <Stack fill>
        <Stack fill><ScrollList key={part.id} variant="reading" bottomInset="textFade" data={[part]} fixedBar={bar}
          header={<>
            {bookmark.failed && <AppText type="body" role="alert" live>{common.actionFailed}</AppText>}
            <ChipRow reading items={chips} selectedKey={part.id} onChoose={key => { speech.stop(); select(key); }} fade />
          </>}
          renderItem={item => (
            <Stack padX="s4" gap="s20">
              <ReadingText textStep={textStep} heading={item.labelVi} reference={item.reference} dropCap={item.chapterDropCap ?? undefined}
                afterHeading={<ReadAloudStart session={speech} words={readAloud} />} speakingIndex={speech.speakingIndex}
                verses={verses} markedLabel={bibleReader.highlighted} missingText={common.unlicensedText} onChoose={openVerse} onMark={openVerse} />
              <Group>
                <Row tall icon="info" label={verses.length ? common.sourceText : common.openSource}
                  onPress={() => router.push({ pathname: '/source/[id]', params: { id: data.sourceId } })} />
              </Group>
            </Stack>
          )} />
        <SoftEdge variant="textFade" placement="bottom" /></Stack>
        <ReadAloudPlayer session={speech} words={readAloud} />
      </Stack>
      <GuideCoach scene="reading" words={guide} doneLabel={common.done} />
    </PageFrame>
  );
}
