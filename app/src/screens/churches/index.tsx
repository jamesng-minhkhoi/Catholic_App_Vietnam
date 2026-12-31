import { router, useLocalSearchParams } from 'expo-router';
import { useChurches, useChurchCoverage, usePlaces } from '@/data/hooks/use-churches';
import { picture } from '@/data/hooks/pictures';
import { useWords } from '@/i18n/use-words';
import { ChurchCard } from '@/components/church-card';
import { Row } from '@/components/row';
import { TopBar } from '@/components/top-bar';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';
import { Empty } from '@/components/empty';

export default function ChurchesScreen() {
  const { common, churches, churchDetail, tabs } = useWords();
  const { place: id } = useLocalSearchParams<{ place?: string }>();
  const places = usePlaces();
  const place = places.data?.find(item => item.id === id);
  const coverage = useChurchCoverage();
  const result = useChurches();
  const rows = result.data?.filter(item => !place || item.wardVi === place.nameVi || item.provinceVi === place.nameVi) ?? [];
  return <PageFrame>
    <AppText type="title" role="header">{tabs.churches}</AppText>
    <TopBar insetByParent search={{ value: '', placeholder: churches.searchPlaceholder, clearLabel: common.clearSearch,
      onChangeText: query => router.push({ pathname: '/churches/search', params: { query } }) }} />
    <Row icon="pin" label={place?.nameVi ?? churches.chooseProvince} onPress={() => router.push('/churches/place')} />
    {coverage.data && <AppText tone="textQuiet">{coverage.data.noticeVi}</AppText>}
    {result.status === 'loading' ? <Spinner /> : <ScrollList variant="reading" data={rows} keyExtractor={item => item.id}
      empty={<Empty icon="church" title={churches.noNearbyChurch} detail={churches.stillFindByPlace} />}
      renderItem={item => <Stack padY="s8"><ChurchCard name={item.nameVi} address={item.addressVi}
        avatar={picture(item.patronAvatarAsset)} photoLabel={item.nameVi} noTimeLabel={churchDetail.unverifiedTimes}
        onPress={() => router.push({ pathname: '/church/[id]', params: { id: item.id } })} /></Stack>} />}
  </PageFrame>;
}
