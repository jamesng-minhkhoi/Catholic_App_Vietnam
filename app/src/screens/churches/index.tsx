import { useState } from 'react';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { ChipRow } from '@/components/chip-row';
import { FloatingMapButton } from '@/components/floating-map-button';
import { Stack } from '@/primitives/stack';
import { Button } from '@/primitives/button';
import { FinderPanel } from '../church-map/finder-panel';
import { useAccessibleMapPreference, useChurchReturnFocus } from '@/data/hooks/use-church-list-focus';
import { useChurchMapAvailability } from '@/data/hooks/use-church-map';
import { useChurchDirectory, churchPreviewName, churchPreviewStreet } from '@/data/hooks/use-churches';
import { useWords } from '@/i18n/use-words';
import { picture, churchArchPicture } from '@/data/hooks/pictures';
import { ChurchDirectoryGrid } from '@/components/church-directory-grid';
import { Row } from '@/components/row';
import { PhotoHeader } from '@/components/photo-header';
import { TopBar } from '@/components/top-bar';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { Spinner } from '@/primitives/spinner';
import { SoftEdge } from '@/primitives/soft-edge';
import { Empty } from '@/components/empty';
import { GuideCoach, useGuideArrival, useGuideFlow } from '@/primitives/guide-coach';

function mapAllowed(available: boolean, guideStep: number, hasPlace: boolean, hasMapChurches: boolean) {
  return available && guideStep !== 7 && !hasPlace && hasMapChurches;
}

export default function ChurchesScreen() {
  const { common, churches, churchDetail, tabs, guide, map } = useWords();
  const focused = useIsFocused();
  useGuideArrival('churches', focused);
  const flow = useGuideFlow();
  const { place: id, view } = useLocalSearchParams<{ place?: string; view?: string }>();
  const [filter, setFilter] = useState('');
  const [headerVisible, setHeaderVisible] = useState(true);
  const { rows, place, coverage, status, homeChurchId, hasMapChurches } = useChurchDirectory(id, filter);
  const capability = useChurchMapAvailability();
  const canMap = mapAllowed(capability.available, flow.step, Boolean(place), hasMapChurches);
  const { showMap, focusHeading, setPreferList } = useAccessibleMapPreference(focused, canMap, capability.screenReader, view === 'list');
  const returnFocus = useChurchReturnFocus(focused, capability.screenReader);
  const search = <TopBar insetByParent search={{ value: '', placeholder: churches.searchPlaceholder, clearLabel: common.clearSearch,
      onChangeText: query => router.push({ pathname: '/churches/search', params: { query } }) }} />;
  const canTimedFilter = rows.some(item => !item.sample && item.scheduleStatus === 'verified');
  const chips = [{ key: 'nearby', label: churches.nearYou }, { key: 'evening', label: churches.eveningMass }, { key: 'sunday', label: churches.sundayChip }];
  const disabledKeys = canTimedFilter ? ['nearby'] : ['nearby', 'evening', 'sunday'];
  const header = <>
    <PhotoHeader finder focusTitle={focusHeading} title={tabs.churches} label={tabs.churches}>{search}</PhotoHeader>
    <ChipRow items={chips} selectedKey={filter} disabledKeys={disabledKeys} onChoose={key => setFilter(previous => previous === key ? '' : key)} fade />
    {place && <Row icon="pin" label={place.nameVi} onPress={() => router.push('/churches/place')} />}
  </>;
  if (showMap) return <PageFrame>
    <AppText type="title" role="header">{tabs.churches}</AppText>
    {search}
    <Button variant="compact" label={map.viewList} onPress={() => { setHeaderVisible(true); setPreferList(true); }} />
    <FinderPanel />
    <GuideCoach scene="churches" words={guide} doneLabel={common.done} />
  </PageFrame>;
  return <PageFrame variant="edgeToEdge" lightStatus={headerVisible}
    floatingTabAction={canMap ? <FloatingMapButton label={common.map} onPress={() => { setFilter(''); setPreferList(false); if (view === 'list') router.setParams({ view: undefined }); }} /> : undefined}>
    <Stack fill padX="s16">
      {status === 'loading' ? <Spinner /> : <ChurchDirectoryGrid header={header}
        onScrollOffsetChange={offset => setHeaderVisible(offset < 184)}
        rows={rows.map(item => ({ id: item.id, focusOnReturn: returnFocus.returnId === item.id, name: item.nameVi, address: item.addressVi, displayName: churchPreviewName(item.nameVi), displayAddress: churchPreviewStreet(item.addressVi), photo: churchArchPicture(item.photoAsset) ?? picture(item.photoAsset), status: churchDetail.unverifiedTimes, homeLabel: item.id === homeChurchId ? churchDetail.homeChurch : undefined }))}
        onChoose={id => { returnFocus.remember(id); router.push({ pathname: '/church/[id]', params: { id } }); }} bottomInset="cta"
        empty={<Empty icon="church" title={churches.noNearbyChurch} detail={churches.stillFindByPlace} actionLabel={churches.chooseProvince} onAction={() => router.push('/churches/place')} />}
        footer={coverage && <AppText tone="textQuiet">{coverage.noticeVi}</AppText>} />}
    </Stack>
    {!headerVisible && <SoftEdge variant="statusBar" placement="top" />}
    <GuideCoach scene="churches" words={guide} doneLabel={common.done} />
  </PageFrame>;
}
