import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useHour } from '@/data/hooks/use-hours';
import { usePreferences } from '@/data/hooks/use-preferences';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Empty } from '@/components/empty';
import { Row } from '@/components/row';
import { ChipRow } from '@/components/chip-row';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';
import { Button } from '@/primitives/button';

export default function HourReaderScreen() {
  const { date, office } = useLocalSearchParams<{ date: string; office: Parameters<typeof useHour>[1] }>();
  const { common, nightPrayer, textSize, e1 } = useWords();
  const { textStep } = usePreferences();
  const { data, status } = useHour(date, office);
  const [index, select] = useState(0);
  const back = () => router.canGoBack() ? router.back() : router.replace('/hours');
  const part = data?.parts[index];
  const last = !data || index >= data.parts.length - 1;
  return <PageFrame variant="reading">
    <TopBar insetByParent backLabel={common.close} onBack={back} actions={[{ key: textSize.title, label: textSize.title,
      icon: 'text-size', glyph: e1.previewGlyph, onPress: () => router.push('/text-settings') }]} />
    {status === 'loading' ? <Spinner /> : !data ? <Empty icon="clock" title={nightPrayer.hourNotFound} actionLabel={common.back} onAction={back} /> :
      <ScrollList variant="reading" bottomInset="none" key={String(index)} data={[data]} renderItem={item => <Stack gap="s16">
        <AppText type="title" role="header">{item.titleVi}</AppText>
        {item.textAvailable && part ? <>
          <ChipRow reading items={item.parts.map((step, i) => ({ key: String(i), label: step.titleVi }))} selectedKey={String(index)} onChoose={key => select(Number(key))} />
          <AppText type="section">{part.titleVi}</AppText>
          <AppText type="reading" textStep={textStep}>{part.text}</AppText>
          <AppText tone="textQuiet">{nightPrayer.partOf(index + 1, item.parts.length)}</AppText>
          <Button label={last ? common.done : common.next} onPress={() => last ? back() : select(index + 1)} />
        </> : <AppText>{common.unlicensedText}</AppText>}
        <Row icon="info" label={common.openSource} onPress={() => router.push({ pathname: '/source/[id]', params: { id: item.sourceId } })} />
      </Stack>} />}
  </PageFrame>;
}
