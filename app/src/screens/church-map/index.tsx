import { router } from 'expo-router';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Empty } from '@/components/empty';
import { PageFrame } from '@/primitives/page-frame';
import { Stack } from '@/primitives/stack';

export default function ChurchMapScreen() {
  const { common, map, more } = useWords();
  const back = () => router.canGoBack() ? router.back() : router.replace('/churches');
  return <PageFrame><TopBar insetByParent backLabel={common.back} onBack={back} />
    <Stack padY="s20"><Empty icon="map" title={more.unavailable} detail={map.listStillAvailable} actionLabel={map.viewList} onAction={back} /></Stack>
  </PageFrame>;
}
