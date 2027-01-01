import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { picture } from '@/data/hooks/pictures';
import { useChurchSearch } from '@/data/hooks/use-churches';
import { useWords } from '@/i18n/use-words';
import { Row } from '@/components/row';
import { ResultRow } from '@/components/result-row';
import { TopBar } from '@/components/top-bar';
import { Empty } from '@/components/empty';
import { PageFrame } from '@/primitives/page-frame';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';

export default function ChurchSearchScreen() {
  const { query: initial } = useLocalSearchParams<{ query?: string }>();
  const [query, set] = useState(initial ?? '');
  const { common, churches, churchDetail } = useWords();
  const { status, rows } = useChurchSearch(query);
  const back = () => router.canGoBack() ? router.back() : router.replace('/churches');
  return <PageFrame>
    <TopBar insetByParent search={{ value: query, onChangeText: set, placeholder: churches.searchPlaceholder,
      clearLabel: common.clearSearch, onClear: back, autoFocus: true }} backLabel={common.back} onBack={back} />
    <Row icon="pin" label={churches.chooseProvince} onPress={() => router.push('/churches/place')} />
    {status === 'loading' ? <Spinner /> : <ScrollList variant="reading" data={rows} keyExtractor={item => item.id}
      empty={<Empty icon="church" title={common.notFound} />} renderItem={item => <ResultRow name={item.nameVi}
        address={item.addressVi} photo={picture(item.photoAsset)} photoLabel={item.nameVi} noTimeLabel={churchDetail.unverifiedTimes} divider
        onPress={() => router.push({ pathname: '/church/[id]', params: { id: item.id } })} />} />}
  </PageFrame>;
}
