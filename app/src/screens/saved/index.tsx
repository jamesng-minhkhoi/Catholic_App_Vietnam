import { router } from 'expo-router';
import { useNotes } from '@/data/hooks/use-notes';
import { useSaved } from '@/data/hooks/use-saved';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Row } from '@/components/row';
import { Empty } from '@/components/empty';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { SectionHeading } from '@/primitives/section-heading';
import { Group } from '@/primitives/group';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';

export default function SavedScreen() {
  const { common, saved, bibleSearch } = useWords();
  const notes = useNotes();
  const result = useSaved();
  const back = () => router.canGoBack() ? router.back() : router.replace('/more');
  const data = result.data;
  return <PageFrame>
    <TopBar insetByParent backLabel={common.back} onBack={back} />
    <AppText type="title" role="header">{saved.title}</AppText>
    {result.status === 'loading' ? <Spinner /> : !data ? <Empty icon="bookmark" title={saved.empty} detail={saved.emptyHint} /> :
      <ScrollList variant="reading" bottomInset="none" data={[data]} renderItem={item => <Stack gap="s20">
        <SectionHeading title={saved.sectionBible} /><Group>{item.bible.map(entry => <Row key={entry.id}
          label={entry.referenceVi} detail={entry.removedFromPack ? saved.removedFromPack : entry.statusLabelVi}
          onPress={() => router.push({ pathname: '/bible/[book]/[chapter]', params: { book: entry.bookId, chapter: String(entry.chapter) } })} divider />)}</Group>
        {notes.data && notes.data.length > 0 && <><SectionHeading title={bibleSearch.yourNotes} /><Group>{notes.data.map(entry => <Row key={entry.id}
          label={entry.referenceVi} detail={entry.body} onPress={() => router.push({ pathname: '/note/[id]', params: { id: entry.id } })} divider />)}</Group></>}
        <SectionHeading title={saved.sectionPrayer} /><Group>{item.prayers.map(entry => <Row key={entry.id} label={entry.titleVi}
          detail={entry.removedFromPack ? saved.removedFromPack : entry.subtitleVi}
          onPress={() => entry.kind === 'prayer' ? router.push({ pathname: '/prayers/[id]', params: { id: entry.targetId } }) : router.push('/hours')} divider />)}</Group>
        <SectionHeading title={saved.sectionChurch} /><Group>{item.churches.map(entry => <Row key={entry.id} label={entry.nameVi}
          detail={entry.addressVi} onPress={() => router.push({ pathname: '/church/[id]', params: { id: entry.churchId } })} divider />)}</Group>
      </Stack>} />}
  </PageFrame>;
}
