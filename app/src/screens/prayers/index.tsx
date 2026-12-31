import { router } from 'expo-router';
import { usePrayers } from '@/data/hooks/use-prayers';
import { picture } from '@/data/hooks/pictures';
import { useWords } from '@/i18n/use-words';
import { PhotoHeader } from '@/components/photo-header';
import { HeroContinueRow } from '@/components/hero-continue-row';
import { WhiteSheet } from '@/components/white-sheet';
import { Row } from '@/components/row';
import { TopBar } from '@/components/top-bar';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { ScrollList } from '@/primitives/scroll-list';
import { Stack } from '@/primitives/stack';
import { Empty } from '@/components/empty';
import { Spinner } from '@/primitives/spinner';

export default function PrayersScreen() {
  const { prayerList, common, settings } = useWords();
  const result = usePrayers();
  const list = result.data ?? [];
  const featured = list.find(item => item.featuredLabelVi);
  const remaining = list.filter(item => item.id !== featured?.id);
  const back = () => router.canGoBack() ? router.back() : router.replace('/more');
  const open = (id: string) => router.push({ pathname: '/prayers/[id]', params: { id } });
  return <PageFrame variant="edgeToEdge" lightStatus photoBar={<TopBar onPhoto backLabel={common.back} onBack={back} />}>
    <ScrollList windowPhoto={result.status === 'ready' ? 'lancets' : undefined} variant="photo" bottomInset="none" data={[prayerList.title]} renderItem={title => <>
      <PhotoHeader variant="day" label={title} title={title} source={picture('places/night-light-standin')}>
        {featured && <HeroContinueRow label={featured.titleVi} title={featured.titleVi} subtitle={featured.featuredLabelVi ?? undefined} onPress={() => open(featured.id)} />}
      </PhotoHeader>
      <WhiteSheet><Stack gap="s16">
        {result.status === 'loading' ? <Spinner /> : remaining.length ? <Group>{remaining.map((item, index) =>
          <Row key={item.id} label={item.titleVi} divider={index < remaining.length - 1} onPress={() => open(item.id)} />)}</Group> :
          <Empty icon="book-open" title={prayerList.missingPack} actionLabel={settings.downloadedContent} onAction={() => router.push('/settings/downloads')} />}
      </Stack></WhiteSheet>
    </>} />
  </PageFrame>;
}
