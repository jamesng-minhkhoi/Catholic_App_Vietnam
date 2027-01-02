import { useReadAloud } from '@/data/hooks/use-read-aloud';
import { ReadAloudStart } from '@/components/read-aloud-start';
import { ReadAloudPlayer } from '@/components/read-aloud-player';
import { router, useLocalSearchParams } from 'expo-router';
import { useHourProgress } from '@/data/hooks/use-hour-progress';
import { useHour, hourWeekday } from '@/data/hooks/use-hours';
import { usePreferences } from '@/data/hooks/use-preferences';
import { useWords } from '@/i18n/use-words';
import { Empty } from '@/components/empty';
import { Row } from '@/components/row';
import { StepTabs } from '@/components/step-tabs';
import { NightPrayerFooter } from '@/components/night-prayer-footer';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';
import { RoundButton } from '@/primitives/round-button';

function useHourReader() {
  const { date, office } = useLocalSearchParams<{ date: string; office: Parameters<typeof useHour>[1] }>();
  const { common, nightPrayer, textSize, e1, readAloud } = useWords();
  const { textStep } = usePreferences();
  const { data, status } = useHour(date, office);
  const { index, select, busy, failed } = useHourProgress(date, data);
  const weekday = hourWeekday(date);
  const back = () => router.canGoBack() ? router.back() : router.replace('/hours');
  const part = data?.parts[index];
  const last = !data || index >= data.parts.length - 1;
  const dark = office === 'compline';
  const mode = dark ? 'dark' as const : 'light' as const;
  const round = dark ? 'onBlack' as const : 'light' as const;
  const next = async () => {
    if (last) { if (await select(index, true)) back(); }
    else await select(index + 1);
  };
  const tabs = data?.parts.map((step, i) => ({ key: String(i), label: step.titleVi })) ?? [];
  const available = Boolean(data?.textAvailable && part);
  return { available, common, nightPrayer, textSize, e1, readAloud, textStep, data, status, index, select, busy, failed, weekday, back, part, last, dark, mode, round, next, tabs };
}

function useHourSpeech(model: ReturnType<typeof useHourReader>) {
  const { data, available, index, part } = model;
  return useReadAloud(data?.sourceId, available, data?.sample === true,
    (data?.id ?? '') + ':' + index, part && available ? [{ label: part.titleVi, text: part.text }] : []);
}
function showHourFooter(part: unknown, available: boolean, active: boolean) {
  return Boolean(part && available && !active);
}
export default function HourReaderScreen() {
  const model = useHourReader();
  const { available, common, nightPrayer, textSize, e1, readAloud, textStep, data, status, index, select, failed, weekday, back, part, dark, mode, round, tabs, last, busy, next } = model;
  const speech = useHourSpeech(model);
  return <PageFrame variant={dark ? 'nightPrayer' : 'dayPrayer'}>
    <Stack direction="row" justify="space-between" align="center">
      <RoundButton label={common.close} icon="close" variant={round} onPress={back} />
      <RoundButton label={textSize.title} icon="text-size" glyph={e1.previewGlyph} variant={round} onPress={() => router.push('/text-settings')} />
    </Stack>
    {status === 'loading' ? <Spinner /> : !data ? <Empty icon="clock" title={nightPrayer.hourNotFound} actionLabel={common.back} onAction={back} /> :
      <Stack fill>
        {failed && <AppText>{common.actionFailed}</AppText>}
        {available && <StepTabs mode={mode} tabs={tabs} activeKey={String(index)} onSelect={key => { speech.stop(); select(Number(key)); }} />}
        <ScrollList variant="reading" bottomInset="none" floatingFooter={<ReadAloudPlayer session={speech} words={readAloud} />} showFloatingFooter={speech.active} key={String(index)} data={[data]} renderItem={item => <Stack gap="s20" padY="s32">
          <Stack gap="s4" padY="s32">
            <AppText type="title" role="header" align="center">{item.titleVi}</AppText>
            {weekday !== undefined && <AppText type="title" align="center" tone="textQuiet">{common.weekdayLong(weekday)}</AppText>}
          </Stack>
          <ReadAloudStart session={speech} words={readAloud} />
          {available && part ? <AppText type="reading" align="center" textStep={textStep}>{part.text}</AppText> :
            <AppText align="center">{common.unlicensedText}</AppText>}
          <Row icon="info" label={common.openSource} onPress={() => router.push({ pathname: '/source/[id]', params: { id: item.sourceId } })} />
        </Stack>} />
        {part && showHourFooter(part, available, speech.active) && <NightPrayerFooter mode={mode} current={index + 1} total={data.parts.length}
          stepTitle={part.titleVi} stepCounter={nightPrayer.partOf(index + 1, data.parts.length)}
          nextLabel={last ? common.done : common.next} busy={busy} busyLabel={common.next} onNext={next} />}
      </Stack>}
  </PageFrame>;
}
