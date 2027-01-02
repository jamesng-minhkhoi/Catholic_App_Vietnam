import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useChurch } from '@/data/hooks/use-churches';
import { useChurchJournal, useJournalActions, visitDateLabel, journalPhotoSource } from '@/data/hooks/use-journal';
import { usePreferences } from '@/data/hooks/use-preferences';
import { useWords } from '@/i18n/use-words';
import { PageFrame } from '@/primitives/page-frame';
import { TopBar } from '@/components/top-bar';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { Button } from '@/primitives/button';
import { ScrollList, SwipePage } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';
import { ActionPair } from '@/components/action-pair';
import { Photo } from '@/primitives/photo';

export default function Gallery() {
  const { id, visit } = useLocalSearchParams<{ id: string; visit: string }>();
  const { common, journal } = useWords(); const { language } = usePreferences();
  const church = useChurch(id); const all = useChurchJournal(id); const [selected, select] = useState(visit); const { busy, error, removeVisit } = useJournalActions();
  const visits = all.data ?? []; const index = visits.findIndex(entry => entry.id === selected); const current = visits[index];
  async function remove() { if (current && await removeVisit(id, current.id, journal.delete, journal.confirmDelete, common.close)) router.back(); }
  return <PageFrame><TopBar insetByParent backLabel={common.back} onBack={router.back} />
    {church.status === 'loading' || all.status === 'loading' ? <Spinner /> : church.status !== 'ready' || !current ? <AppText role="alert">{journal.unavailable}</AppText> : <ScrollList variant="reading" data={[current]} bottomInset="none" renderItem={entry => <Stack gap="s16">
      <AppText type="title" role="header">{church.data.nameVi}</AppText>
      <AppText tone="textQuiet">{journal.position(index + 1, visits.length)}</AppText>
      <SwipePage previous={index > 0 && !busy ? () => select(visits[index - 1].id) : undefined} next={index < visits.length - 1 && !busy ? () => select(visits[index + 1].id) : undefined}><Stack gap="s16">
      {entry.photoFile && <Photo source={{ uri: journalPhotoSource(entry.photoFile) }} label={journal.photoLabel} privateLocal frameHeight="churchPhotoHeight" />}
      <AppText type="section" role="header">{visitDateLabel(entry.visitedOn, language)}</AppText>
      {entry.note && <AppText>{entry.note}</AppText>}
      </Stack></SwipePage>
      <ActionPair secondaryLabel={journal.previous} mainLabel={journal.next} onSecondaryPress={() => select(visits[index - 1].id)} onMainPress={() => select(visits[index + 1].id)} secondaryDisabled={index <= 0 || busy} mainDisabled={index >= visits.length - 1 || busy} />
      <AppText type="section" role="header">{journal.editOrDelete}</AppText>
      <Button label={journal.edit} disabled={busy} variant="second" onPress={() => router.push({ pathname: '/church/[id]/journal/edit', params: { id, visit: entry.id } })} />
      <Button label={journal.delete} disabled={busy} variant="text" onPress={remove} />
      {error && <AppText role="alert">{journal.failed}</AppText>}
    </Stack>} />}
  </PageFrame>;
}
