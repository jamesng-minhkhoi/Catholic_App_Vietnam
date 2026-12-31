import { router } from 'expo-router';
import { useNotes } from '@/data/hooks/use-notes';
import { useSaved } from '@/data/hooks/use-saved';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Row } from '@/components/row';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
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
  const { common, yourData } = useWords();
  const { loading, count, churches, history } = useLocalCounts();
  const back = () => router.canGoBack() ? router.back() : router.replace('/settings');
  return <PageFrame>
    <TopBar insetByParent backLabel={common.back} onBack={back} />
    <Stack gap="s20"><AppText type="title" role="header">{yourData.title}</AppText>
      <AppText>{yourData.onlyOnDevice}</AppText>
      {loading ? <Spinner /> : <Group>
        <Row label={yourData.notesAndHighlights} value={yourData.itemsCount(count)} divider onPress={() => router.push('/saved')} />
        <Row variant="value" label={yourData.savedChurches} value={yourData.itemsCount(churches)} divider />
        <Row variant="value" label={yourData.recentlyRead} value={yourData.itemsCount(history)} />
      </Group>}
      <AppText tone="textQuiet">{yourData.privacyNote}</AppText>
    </Stack>
  </PageFrame>;
}
