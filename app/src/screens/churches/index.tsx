import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useChurchDirectory } from '@/data/hooks/use-churches';
import { picture } from '@/data/hooks/pictures';
import { useWords } from '@/i18n/use-words';
import { ChipRow } from '@/components/chip-row';
import { FloatingMapButton } from '@/components/floating-map-button';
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
  const [filter, setFilter] = useState('');
  const { rows, place, coverage, status } = useChurchDirectory(id, filter);
  const chips = [{ key: 'nearby', label: churches.nearYou }, { key: 'evening', label: churches.eveningMass }, { key: 'sunday', label: churches.sundayChip }];
  const emptyDirectory = status === 'ready' && !rows.length;
  return <PageFrame floatingTabAction={<FloatingMapButton label={common.map} onPress={() => router.push('/churches/map')} />}>
    <AppText type="title" role="header">{tabs.churches}</AppText>
    <TopBar insetByParent search={{ value: '', placeholder: churches.searchPlaceholder, clearLabel: common.clearSearch,
      onChangeText: query => router.push({ pathname: '/churches/search', params: { query } }) }} />
    <ChipRow items={chips} selectedKey={filter} onChoose={key => setFilter(previous => previous === key ? '' : key)} disabledKey="nearby" fade />
    {place && <Row icon="pin" label={place.nameVi} onPress={() => router.push('/churches/place')} />}
    {status === 'loading' ? <Spinner /> : <ScrollList variant="reading" bottomInset="cta" data={rows} keyExtractor={item => item.id}
      windowPhoto={emptyDirectory ? 'lancets' : undefined}
      empty={<Empty icon="church" title={churches.noNearbyChurch} detail={churches.stillFindByPlace} actionLabel={churches.chooseProvince} onAction={() => router.push('/churches/place')} />}
      footer={coverage && <AppText tone="textQuiet">{coverage.noticeVi}</AppText>}
      renderItem={item => <Stack padY="s8"><ChurchCard name={item.nameVi} address={item.addressVi}
        photo={picture(item.photoAsset)} avatar={picture(item.patronAvatarAsset)} photoLabel={item.nameVi} noTimeLabel={churchDetail.unverifiedTimes}
        onPress={() => router.push({ pathname: '/church/[id]', params: { id: item.id } })} /></Stack>} />}
  </PageFrame>;
}
