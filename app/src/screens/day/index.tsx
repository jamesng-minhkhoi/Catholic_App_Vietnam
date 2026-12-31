import { router, useLocalSearchParams, Redirect } from 'expo-router';
import { useDayDetails } from '@/data/hooks/use-day';
import { useReadingBookmark } from '@/data/hooks/use-saved';
import { useWords } from '@/i18n/use-words';
import { PhotoHeader } from '@/components/photo-header';
import { WhiteSheet } from '@/components/white-sheet';
import { Row } from '@/components/row';
import { TopBar } from '@/components/top-bar';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { ScrollList } from '@/primitives/scroll-list';
import { Stack } from '@/primitives/stack';
import { AppText } from '@/primitives/app-text';
import { Button } from '@/primitives/button';
import { Spinner } from '@/primitives/spinner';

function back() {
  if (router.canGoBack()) router.back();
  else router.replace('/calendar');
}

export default function Day() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const info = useDayDetails(date);
  const { title, civil, items, meta, source } = info;
  const { common, day, calendar, sources } = useWords();
  const bookmark = useReadingBookmark(date, 'dayIds');
  if (info.invalid) return <Redirect href={{ pathname: '/calendar', params: { invalidDay: date } }} />;
  if (info.loading) return <PageFrame><Spinner /></PageFrame>;
  const read = (part?: string) => router.push({ pathname: '/readings/[date]', params: part ? { date, part } : { date } });
  const actions = title ? [{
    key: day.saveDay, label: bookmark.selected ? common.saved : day.saveDay,
    icon: bookmark.selected ? 'bookmark-solid' as const : 'bookmark' as const,
    selected: bookmark.selected, disabled: bookmark.disabled, onPress: bookmark.toggle,
  }] : [];
  return (
    <PageFrame variant="edgeToEdge" lightStatus
      photoBar={<TopBar onPhoto backLabel={common.back} onBack={back} actions={actions} />}
      footer={items.length ? <Button fullWidth label={common.read} onPress={() => read()} /> : null}>
      <ScrollList variant="photo" bottomInset="none" data={[info]} renderItem={(_, __, offset) => (
        <>
          <PhotoHeader variant="day" focal={info.focal} source={info.photo} label={title ?? calendar.noDayData} scrollOffset={offset} />
          <WhiteSheet>
            <Stack gap="s16">
              <Stack padX="s4">
                <AppText role="header" type="name">{title ?? calendar.noDayData}</AppText>
                {civil && <AppText type="name" tone="textLargeGrey">{common.timelineAria(civil.weekday, civil.day, civil.month, false)}</AppText>}
                {meta && <AppText type="label" tone="textQuiet">{meta}</AppText>}
              </Stack>
              {bookmark.failed && <AppText>{common.actionFailed}</AppText>}
              <Stack gap="s4">
                {items.length ? <Group>
                  {items.map(item => <Row key={item.id} label={item.labelVi} value={item.reference}
                    divider={item !== items.at(-1)} onPress={() => read(item.id)} />)}
                </Group> : title && <AppText>{calendar.noDayData}</AppText>}
                <Row icon="verified" label={source ? day.calendarSource : sources.title} onPress={() => source
                  ? router.push({ pathname: '/source/[id]', params: { id: source } }) : router.push('/sources')} />
              </Stack>
            </Stack>
          </WhiteSheet>
        </>
      )} />
    </PageFrame>
  );
}
