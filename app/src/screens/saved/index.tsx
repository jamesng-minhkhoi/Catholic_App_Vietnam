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
  const { common, saved, bibleReader } = useWords();
  const notes = useNotes();
  const result = useSaved();
  const back = () => router.canGoBack() ? router.back() : router.replace('/more');
  const data = result.data;
  const empty = data && notes.data && ![data.bible, data.prayers, data.churches, data.readingIds, data.dayIds, notes.data]
    .some(items => items?.length);
  return <PageFrame>
    <TopBar insetByParent backLabel={common.back} onBack={back} />
    <AppText type="title" role="header">{saved.title}</AppText>
    {result.status === 'loading' ? <Spinner /> : !data || empty ?
      <ScrollList windowPhoto="lancets" variant="reading" bottomInset="none" data={[saved.empty]}
        renderItem={title => <Empty icon="bookmark" title={title} detail={saved.emptyHint} />} /> :
      <ScrollList variant="reading" bottomInset="none" data={[data]} renderItem={item => <Stack gap="s20">
        <SectionHeading title={saved.sectionBible} /><Group>{item.bible.map(entry => <Row key={entry.id}
          icon={entry.kind === 'note' ? 'note' : entry.kind === 'highlight' ? 'highlight' : 'bookmark'}
          label={entry.referenceVi} detail={entry.removedFromPack ? saved.removedFromPack : entry.statusLabelVi}
          onPress={() => entry.kind === 'note' && entry.noteId ? router.push({ pathname: '/note/[id]', params: { id: entry.noteId } }) :
            router.push({ pathname: '/bible/[book]/[chapter]', params: { book: entry.bookId, chapter: String(entry.chapter) } })} divider />)}
          {notes.data?.filter(entry => !item.bible.some(mark => mark.noteId === entry.id)).map(entry => <Row key={entry.id} icon="note"
            label={entry.referenceVi} detail={bibleReader.note} onPress={() => router.push({ pathname: '/note/[id]', params: { id: entry.id } })} divider />)}
        </Group>
        <SectionHeading title={saved.sectionPrayer} /><Group>{item.prayers.map(entry => <Row key={entry.id} icon="book-open" label={entry.titleVi}
          detail={entry.removedFromPack ? saved.removedFromPack : entry.subtitleVi}
          onPress={() => entry.kind === 'prayer' ? router.push({ pathname: '/prayers/[id]', params: { id: entry.targetId } }) : router.push('/hours')} divider />)}</Group>
        <SectionHeading title={saved.sectionChurch} /><Group>{item.churches.map(entry => <Row key={entry.id} icon="church" label={entry.nameVi}
          detail={entry.addressVi} onPress={() => router.push({ pathname: '/church/[id]', params: { id: entry.churchId } })} divider />)}</Group>
      </Stack>} />}
  </PageFrame>;
}
