import { router, useLocalSearchParams } from 'expo-router';
import { picture } from '@/data/hooks/pictures';
import { useChurchBookmark } from '@/data/hooks/use-saved-items';
import { useChurch } from '@/data/hooks/use-churches';
import { useWords } from '@/i18n/use-words';
import { PhotoHeader } from '@/components/photo-header';
import { WhiteSheet } from '@/components/white-sheet';
import { TopBar } from '@/components/top-bar';
import { Row } from '@/components/row';
import { Empty } from '@/components/empty';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { ScrollList } from '@/primitives/scroll-list';
import { Stack } from '@/primitives/stack';
import { Spinner } from '@/primitives/spinner';

export default function ChurchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { common, churchDetail } = useWords();
  const { data, status } = useChurch(id);
  const bookmark = useChurchBookmark(data);
  const back = () => router.canGoBack() ? router.back() : router.replace('/churches');
  const bar = <TopBar onPhoto backLabel={common.back} onBack={back} actions={[{ key: churchDetail.saveChurch,
    label: bookmark.selected ? common.saved : churchDetail.saveChurch, icon: bookmark.selected ? 'bookmark-solid' : 'bookmark',
    selected: bookmark.selected, disabled: bookmark.disabled, onPress: bookmark.toggle }]} />;
  if (!data) return <PageFrame>{status === 'loading' ? <Spinner /> : <Empty icon="church" title={churchDetail.churchNotFound}
    actionLabel={common.back} onAction={back} />}</PageFrame>;
  return <PageFrame variant="edgeToEdge" lightStatus photoBar={bar}>
    <ScrollList variant="photo" bottomInset="none" data={[data]} renderItem={item => <>
      <PhotoHeader variant="church" label={item.nameVi} title={item.nameVi} source={picture(item.photoAsset)} />
      <WhiteSheet><Stack gap="s20">
        <AppText type="name">{item.addressVi}</AppText>
        {bookmark.failed && <AppText>{common.actionFailed}</AppText>}
        <AppText type="section" role="header">{churchDetail.unverifiedTimes}</AppText>
        <Group>
          <Row icon="info" label={common.sourceText} onPress={() => router.push({ pathname: '/source/[id]', params: { id: item.sourceId } })} />
          {item.photoSourceId && <Row icon="info" label={churchDetail.photoSource} onPress={() => router.push({ pathname: '/source/[id]', params: { id: item.photoSourceId } })} />}
        </Group>
      </Stack></WhiteSheet>
    </>} />
  </PageFrame>;
}
