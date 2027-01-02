import { useState } from 'react';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { FloatingMapButton } from '@/components/floating-map-button';
import { ChurchDirectoryGrid } from '@/components/church-directory-grid';
import { TopBar } from '@/components/top-bar';
import { Stack } from '@/primitives/stack';
import { Button } from '@/primitives/button';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { Spinner } from '@/primitives/spinner';
import { SoftEdge } from '@/primitives/soft-edge';
import { GuideCoach, useGuideArrival, useGuideFlow } from '@/primitives/guide-coach';
import { FinderPanel } from '../church-map/finder-panel';
import { useAccessibleMapPreference, useChurchReturnFocus } from '@/data/hooks/use-church-list-focus';
import { useChurchMapAvailability } from '@/data/hooks/use-church-map';
import { mapAllowed, mapButtonAllowed } from '@/data/hooks/church-directory-helpers';
import { useChurchDirectoryView } from '@/data/hooks/use-church-directory-view';
import { churchRowEntry, filterActionLabel, thirdLineDisplay, visibleDirectoryRows } from '@/data/hooks/use-church-directory-props';
import { useChurchCoverage, churchPreviewName } from '@/data/hooks/use-churches';
import { picture, churchArchPicture } from '@/data/hooks/pictures';
import { useWords } from '@/i18n/use-words';
import { EmptyState } from './empty-state';
import { EveningFooter } from './evening-footer';
import { ListHeader } from './list-header';
import { usePlaceRouteSync } from './use-place-route-sync';

const HEADER_FOLD_OFFSET = 184;

export default function ChurchesScreen() {
  const { common, churches, churchDetail, tabs, guide, map } = useWords();
  const focused = useIsFocused();
  useGuideArrival('churches', focused);
  const flow = useGuideFlow();
  const { place: placeParam, view: viewParam } = useLocalSearchParams<{ place?: string; view?: string }>();
  usePlaceRouteSync(placeParam);
  const coverage = useChurchCoverage();
  const view = useChurchDirectoryView();
  const [headerVisible, setHeaderVisible] = useState(true);
  const capability = useChurchMapAvailability();
  const mapInput = {
    available: capability.available, guideStep: flow.step, hasActiveFilter: view.activeCount > 0,
    locationDenied: view.state.locationDenied, onlyUnknown: view.state.onlyUnknown, hasMapChurches: view.hasMapChurches,
  };
  const canMap = mapAllowed({ ...mapInput, stayOnList: view.state.stayOnList });
  const canMapButton = mapButtonAllowed({ ...mapInput, stayOnList: view.state.stayOnList });
  const { showMap, focusHeading, setPreferList } = useAccessibleMapPreference(focused, canMap, capability.screenReader, viewParam === 'list');
  const returnFocus = useChurchReturnFocus(focused, capability.screenReader);
  const search = <TopBar insetByParent actions={[{ key: 'filter', icon: 'filter', label: filterActionLabel(view.activeCount, churches.filterLabel, churches.filterCountLabel), onPress: () => router.push('/churches/filter') }]}
    search={{ value: '', placeholder: churches.searchPlaceholder, clearLabel: common.clearSearch, onChangeText: query => router.push({ pathname: '/churches/search', params: { query } }) }} />;
  if (showMap) return <PageFrame><AppText type="title" role="header">{tabs.churches}</AppText>{search}
    <Button variant="compact" label={map.viewList} onPress={() => { setHeaderVisible(true); setPreferList(true); }} />
    <FinderPanel /><GuideCoach scene="churches" words={guide} doneLabel={common.done} /></PageFrame>;
  const { homeRow, rows: visible, showFooter } = visibleDirectoryRows(view.rows, view.state.locationDenied, view.locating);
  const header = <ListHeader view={view} search={search} focusTitle={focusHeading} hasHomeRow={Boolean(homeRow)} />;
  const footer = showFooter && <EveningFooter showEveningUnknown={view.showEveningUnknown} hasUserCoords={Boolean(view.state.userCoords)} unknownCount={view.unknownCount} onShowUnknown={view.showUnknown} coverageNotice={coverage.data?.noticeVi} />;
  const rows = visible.map(item => ({
    ...churchRowEntry(item, returnFocus.returnId, churchPreviewName(item.church.nameVi), item.isHome ? churchDetail.homeChurch : undefined, thirdLineDisplay(item, churches, churchDetail.unverifiedTimes)),
    showHomeLabel: !view.state.locationDenied,
    photo: churchArchPicture(item.church.photoAsset) ?? picture(item.church.photoAsset),
  }));
  const mapAction = canMapButton && <FloatingMapButton label={common.map} onPress={() => { view.allowMap(); setPreferList(false); if (viewParam === 'list') router.setParams({ view: undefined }); }} />;
  return <PageFrame variant="edgeToEdge" lightStatus={headerVisible} floatingTabAction={mapAction || undefined}>
    <Stack fill padX="s16">{view.status === 'loading' ? <Spinner /> : <ChurchDirectoryGrid header={header}
      onScrollOffsetChange={offset => setHeaderVisible(offset < HEADER_FOLD_OFFSET)} rows={rows}
      onChoose={id => { returnFocus.remember(id); router.push({ pathname: '/church/[id]', params: { id } }); }}
      bottomInset="cta" empty={<EmptyState view={view} />} footer={footer || undefined} />}</Stack>
    {!headerVisible && <SoftEdge variant="statusBar" placement="top" />}
    <GuideCoach scene="churches" words={guide} doneLabel={common.done} />
  </PageFrame>;
}
