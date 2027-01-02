import { useJournalCount, useJournalActions } from '@/data/hooks/use-journal';
import { router } from 'expo-router';
import { useUserDataActions } from '@/data/hooks/use-user-data';
import { useNotes } from '@/data/hooks/use-notes';
import { useSaved } from '@/data/hooks/use-saved';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Row } from '@/components/row';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';

function useLocalCounts() {
  const notes = useNotes();
  const saved = useSaved();
  return {
    loading: notes.status === 'loading' || saved.status === 'loading',
    count: (notes.data?.length ?? 0) + (saved.data?.bible.filter(item => item.kind === 'highlight').length ?? 0),
    churches: saved.data?.churches.length ?? 0,
    history: saved.data?.recentHistory.length ?? 0,
  };
}

export default function YourDataScreen() {
  const { common, yourData, journal } = useWords();
  const { loading, count, churches, history } = useLocalCounts();
  const actions = useUserDataActions();
  const journalCount = useJournalCount(); const journalActions = useJournalActions();
  const back = () => router.canGoBack() ? router.back() : router.replace('/settings');
  return <PageFrame>
    <TopBar insetByParent backLabel={common.back} onBack={back} />
    <ScrollList variant="reading" bottomInset="none" data={[yourData.title]} renderItem={title => <Stack gap="s20"><AppText type="title" role="header">{title}</AppText>
      <Stack gap="s4"><AppText>{yourData.onlyOnDevice}</AppText><AppText tone="textQuiet">{yourData.noAccount}</AppText></Stack>
      {loading ? <Spinner /> : <Group>
        <Row label={yourData.notesAndHighlights} value={yourData.itemsCount(count)} divider onPress={() => router.push('/saved')} />
        <Row label={yourData.savedChurches} value={yourData.itemsCount(churches)} onPress={() => router.push('/saved')} divider />
        <Row variant="value" label={yourData.recentlyRead} detail={yourData.helpContinue} value={yourData.itemsCount(history)} />
      </Group>}
      <Group>
        <Row label={journal.entries} value={journalCount.status === 'ready' ? yourData.itemsCount(journalCount.data) : undefined} variant="value" loading={journalCount.status === 'loading'} divider />
        <Row label={journal.export} detail={journal.exportNotice} disabled={journalActions.busy || journalCount.status !== 'ready' || journalCount.data === 0} onPress={() => journalActions.exportJournal(journal.export, journal.exportNotice, common.close)} divider />
        <Row label={journal.deleteAll} disabled={journalActions.busy || journalCount.status !== 'ready' || journalCount.data === 0} onPress={() => journalActions.clear(journal.deleteAll, journal.deleteAllNotice, common.close)} />
      </Group>
      {journalActions.error && <AppText role="alert">{journal.failed}</AppText>}
      <Group>
        <Row label={yourData.exportNotes} disabled={actions.busy} onPress={() => actions.exportNotes(yourData.exportNotes)} divider />
        <Row variant="switch" label={yourData.anonymousErrors} detail={yourData.privacyNote} switchValue={false} disabled divider />
        <Row label={yourData.deleteAll} disabled={actions.busy} onPress={() => actions.deleteData(yourData.deleteAll, yourData.deleteAllNote, common.close)} />
      </Group>
      <AppText tone="textQuiet">{yourData.deleteAllNote}</AppText>
      {actions.error && <AppText tone="textQuiet">{actions.error === 'empty' ? yourData.noNotesToExport : common.actionFailed}</AppText>}
    </Stack>} />
  </PageFrame>;
}
