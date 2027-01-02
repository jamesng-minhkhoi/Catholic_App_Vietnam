import { Section as JournalSection } from '@/screens/journal/section';
import { useChurchDirections } from '@/data/hooks/use-church-map';
import { Button } from '@/primitives/button';
import { router, useLocalSearchParams } from 'expo-router';
import { picture } from '@/data/hooks/pictures';
import { useChurchBookmark, useHomeChurch } from '@/data/hooks/use-saved-items';
import { useChurch } from '@/data/hooks/use-churches';
import { useWords } from '@/i18n/use-words';
import { PhotoHeader } from '@/components/photo-header';
import { WhiteSheet } from '@/components/white-sheet';
import { TopBar } from '@/components/top-bar';
import { Row } from '@/components/row';
import { FactLine } from '@/components/fact-line';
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
  const home = useHomeChurch(data);
  const directions = useChurchDirections(data);
  const back = () => router.canGoBack() ? router.back() : router.replace('/churches');
  const bar = <TopBar onPhoto backLabel={common.back} onBack={back} actions={[{ key: churchDetail.saveChurch,
    label: bookmark.selected ? common.saved : churchDetail.saveChurch, icon: bookmark.selected ? 'bookmark-solid' : 'bookmark',
    selected: bookmark.selected, disabled: bookmark.disabled, onPress: bookmark.toggle }]} />;
  if (!data) return <PageFrame>{status === 'loading' ? <Spinner /> : <Empty icon="church" title={churchDetail.churchNotFound}
    actionLabel={common.back} onAction={back} />}</PageFrame>;
  const photoSourceId = data.photoSourceId;
  return <PageFrame variant="edgeToEdge" lightStatus protectPhotoStatus photoBar={bar}>
    <ScrollList variant="photo" bottomInset="none" data={[data]} renderItem={item => <>
      <PhotoHeader variant="church" label={item.nameVi} photoDecorative source={picture(item.photoAsset)} />
      <WhiteSheet><Stack gap="s20">
        <AppText type="name" role="header">{item.nameVi}</AppText>
        <FactLine icon="pin" value={item.addressVi} />
        {!item.sample && <JournalSection churchId={item.id} />}
        {directions.usable && <Button label={churchDetail.directions} onPress={directions.open} />}
        {!item.sample && <Button variant="second" label={home.selected ? churchDetail.removeHomeChurch : churchDetail.setHomeChurch} onPress={home.toggle} disabled={home.disabled} />}
        {(directions.failed || home.failed || bookmark.failed) && <AppText role="alert" live>{common.actionFailed}</AppText>}
        <AppText type="section" role="header">{churchDetail.unverifiedTimes}</AppText>
        <Group>
          <Row icon="info" label={common.sourceText} onPress={() => router.push({ pathname: '/source/[id]', params: { id: item.sourceId } })} />
          {photoSourceId && <Row icon="info" label={churchDetail.photoSource} onPress={() => router.push({ pathname: '/source/[id]', params: { id: photoSourceId } })} />}
        </Group>
      </Stack></WhiteSheet>
    </>} />
  </PageFrame>;
}
