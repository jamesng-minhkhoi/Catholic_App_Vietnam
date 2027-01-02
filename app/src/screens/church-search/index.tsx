import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useExternalChurchSearch } from '@/data/hooks/use-church-map';
import { AppText } from '@/primitives/app-text';
import { useChurchSearch, churchPreviewName, churchPreviewStreet } from '@/data/hooks/use-churches';
import { useWords } from '@/i18n/use-words';
import { Row } from '@/components/row';
import { picture, churchArchPicture } from '@/data/hooks/pictures';
import { ChurchDirectoryGrid } from '@/components/church-directory-grid';
import { TopBar } from '@/components/top-bar';
import { Empty } from '@/components/empty';
import { PageFrame } from '@/primitives/page-frame';
import { Spinner } from '@/primitives/spinner';

export default function ChurchSearchScreen() {
  const { query: initial } = useLocalSearchParams<{ query?: string }>();
  const [query, set] = useState(initial ?? '');
  const { common, churches, churchDetail } = useWords();
  const { status, rows } = useChurchSearch(query);
  const external = useExternalChurchSearch(query);
  const back = () => router.canGoBack() ? router.back() : router.replace('/churches');
  return <PageFrame>
    <TopBar insetByParent search={{ value: query, onChangeText: set, placeholder: churches.searchPlaceholder,
      clearLabel: common.clearSearch, onClear: back, autoFocus: true }} backLabel={common.back} onBack={back} />
    <Row icon="pin" label={churches.chooseProvince} onPress={() => router.push('/churches/place')} />
    {status === 'loading' ? <Spinner /> : <ChurchDirectoryGrid rows={rows.map(item => ({ id: item.id, name: item.nameVi, address: item.addressVi, displayName: churchPreviewName(item.nameVi), displayAddress: churchPreviewStreet(item.addressVi), photo: churchArchPicture(item.photoAsset) ?? picture(item.photoAsset), status: churchDetail.unverifiedTimes }))} onChoose={id => router.push({ pathname: '/church/[id]', params: { id } })}
      empty={<Empty icon="church" title={common.notFound} actionLabel={query.trim() ? churches.externalSearch : undefined} onAction={external.open} />} />}
    {external.failed && <AppText tone="textQuiet">{common.actionFailed}</AppText>}
  </PageFrame>;
}
