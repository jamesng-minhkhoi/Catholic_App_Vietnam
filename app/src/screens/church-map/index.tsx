import { router } from 'expo-router';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Empty } from '@/components/empty';
import { PageFrame } from '@/primitives/page-frame';
import { FinderPanel } from './finder-panel';
import { useChurchMapAvailability } from '@/data/hooks/use-church-map';
import { useChurchDirectory } from '@/data/hooks/use-churches';
import { Stack } from '@/primitives/stack';
import { Button } from '@/primitives/button';

export default function ChurchMapScreen() {
  const { common, map, more } = useWords();
  const { available, offline } = useChurchMapAvailability();
  const { hasMapChurches } = useChurchDirectory();
  const usable = available && hasMapChurches;
  const back = () => router.canGoBack() ? router.back() : router.replace('/churches');
  const list = () => router.replace({ pathname: '/churches', params: { view: 'list' } });
  return <PageFrame><TopBar insetByParent backLabel={common.back} onBack={back} />
    {usable ? <><Button variant="compact" label={map.viewList} onPress={list} /><FinderPanel /></> : <Stack padY="s20"><Empty icon="map" title={offline ? map.mapNeedsNetwork : more.unavailable} detail={map.listStillAvailable} actionLabel={map.viewList} onAction={list} /></Stack>}
  </PageFrame>;
}
