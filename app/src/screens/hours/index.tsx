import { router } from 'expo-router';
import { useSelectedHours } from '@/data/hooks/use-hours';
import { picture } from '@/data/hooks/pictures';
import { useWords } from '@/i18n/use-words';
import { HourRow } from '@/components/hour-row';
import { PhotoHeader } from '@/components/photo-header';
import { WhiteSheet } from '@/components/white-sheet';
import { TopBar } from '@/components/top-bar';
import { Row } from '@/components/row';
import { Empty } from '@/components/empty';
import { AppText } from '@/primitives/app-text';
import { PageFrame } from '@/primitives/page-frame';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';

export default function HoursScreen() {
  const { common, hours, today, datePicker } = useWords();
  const { date, iso, data, status } = useSelectedHours();
  const back = () => router.canGoBack() ? router.back() : router.replace('/more');
  const offices = data ?? [];
  return <PageFrame variant="edgeToEdge" lightStatus photoBar={<TopBar onPhoto backLabel={common.back} onBack={back} />}>
    <ScrollList variant="photo" bottomInset="none" data={[hours.title]} renderItem={title => <>
      <PhotoHeader variant="day" label={title} title={title} source={picture('places/night-light-standin')} />
      <WhiteSheet><Stack gap="s16">
        <Row label={hours.day} value={datePicker.viewDate(date.day, date.month)} onPress={() => router.push('/pick-date')} />
        {status === 'loading' ? <Spinner /> : offices.length ? offices.map((office, index) => <HourRow
          key={office.id} name={office.titleVi} timeLabel={office.timeLabelVi} label={office.titleVi}
          now={office.isCurrent} first={index === 0} last={index === offices.length - 1}
          onPress={() => router.push({ pathname: '/hours/[date]/[office]', params: { date: iso, office: office.office } })} />) :
          <Empty icon="clock" title={today.noData} actionLabel={common.openSource} onAction={() => router.push('/sources')} />}
        <AppText tone="textQuiet">{hours.anytimeNote}</AppText>
      </Stack></WhiteSheet>
    </>} />
  </PageFrame>;
}
