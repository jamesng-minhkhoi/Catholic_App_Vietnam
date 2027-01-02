import { router, useLocalSearchParams } from 'expo-router';
import { useChurch } from '@/data/hooks/use-churches';
import { useJournalVisit } from '@/data/hooks/use-journal';
import { useWords } from '@/i18n/use-words';
import { SheetHeader } from '@/components/sheet-header';
import { Sheet } from '@/primitives/sheet';
import { Spinner } from '@/primitives/spinner';
import { AppText } from '@/primitives/app-text';
import { EditorForm } from './editor-form';
export default function Editor() {
  const { id, visit } = useLocalSearchParams<{ id: string; visit?: string }>(); const { common, journal } = useWords();
  const church = useChurch(id); const entry = useJournalVisit(id, visit ?? '');
  const ready = !visit || entry.status === 'ready';
  const loading = church.status === 'loading' || entry.status === 'loading';
  if (church.status === 'ready' && !church.data.sample && ready) return <EditorForm key={`${id}:${visit ?? 'new'}`} churchId={id} name={church.data.nameVi} existing={entry.data ?? undefined} />;
  return <Sheet size="tall" material="solid"><SheetHeader title={journal.title} closeLabel={common.close} onClose={router.back} />{loading ? <Spinner /> : <AppText role="alert">{journal.unavailable}</AppText>}</Sheet>;
}
