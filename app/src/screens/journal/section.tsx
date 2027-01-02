import { router } from 'expo-router';
import { useChurchJournal, visitDateLabel, journalPhotoSource } from '@/data/hooks/use-journal';
import { usePreferences } from '@/data/hooks/use-preferences';
import { useWords } from '@/i18n/use-words';
import { Stack } from '@/primitives/stack';
import { AppText } from '@/primitives/app-text';
import { Button } from '@/primitives/button';
import { Spinner } from '@/primitives/spinner';
import { Group } from '@/primitives/group';
import { Press } from '@/primitives/press';
import { Photo } from '@/primitives/photo';
import { ScrollRail } from '@/primitives/scroll-list';

export function Section({ churchId }: { churchId: string }) {
  const { journal } = useWords(); const { language } = usePreferences();
  const visits = useChurchJournal(churchId);
  const add = () => router.push({ pathname: '/church/[id]/journal/edit', params: { id: churchId } });
  const cards = [null, ...(visits.data ?? [])];
  return <Stack gap="s12">
    <AppText type="section" role="header">{journal.title}</AppText>
    {visits.status === 'loading' ? <Spinner /> : visits.status !== 'ready' ? <AppText tone="textQuiet" role="alert">{journal.unavailable}</AppText> : <>
      {!visits.data.length ? <><Button label={journal.add} onPress={add} variant="second" /><AppText tone="textQuiet">{journal.hint}</AppText></> : <ScrollRail data={cards} keyExtractor={entry => entry?.id ?? 'add'} renderItem={entry => entry === null ? <Button label={journal.add} onPress={add} variant="second" /> : <Group>
        <Press label={[visitDateLabel(entry.visitedOn, language), entry.note, entry.photoFile && journal.photoLabel].filter(Boolean).join(', ')} onPress={() => router.push({ pathname: '/church/[id]/journal/gallery', params: { id: churchId, visit: entry.id } })}>
          <Stack gap="s8" padY="s8">
            {entry.photoFile && <Photo source={{ uri: journalPhotoSource(entry.photoFile) }} label={journal.photoLabel} privateLocal frameHeight="thumb" />}
            <AppText>{visitDateLabel(entry.visitedOn, language)}</AppText>
            {entry.note && <AppText type="label" tone="textQuiet">{entry.note}</AppText>}
          </Stack>
        </Press>
      </Group>} />}
    </>}
  </Stack>;
}
