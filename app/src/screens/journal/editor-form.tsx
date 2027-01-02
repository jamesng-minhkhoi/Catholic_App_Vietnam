import { router } from 'expo-router';
import { usePreferences } from '@/data/hooks/use-preferences';
import { useWords } from '@/i18n/use-words';
import { SheetHeader } from '@/components/sheet-header';
import { Sheet } from '@/primitives/sheet';
import { ScrollList } from '@/primitives/scroll-list';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { Button } from '@/primitives/button';
import { DateWheel } from '@/primitives/date-wheel';
import { LongTextField } from '@/primitives/long-text-field';
import { ActionPair } from '@/components/action-pair';
import { Photo } from '@/primitives/photo';
import { useJournalEditor } from '@/data/hooks/use-journal-editor';
import { visitDateLabel, visitDateValue, journalPhotoSource, type JournalEntry } from '@/data/hooks/use-journal';

export function EditorForm({ churchId, name, existing }: { churchId: string; name: string; existing?: JournalEntry }) {
  const { common, journal } = useWords(); const { language } = usePreferences();
  const { id, date, note, setNote, photo, busy, error, pick, removePhoto, close, save, setDateValue } = useJournalEditor(churchId, existing, { photoFailed: journal.photoFailed, failed: journal.failed, close: common.close, cancelEdit: journal.cancelEdit, back: common.back }, router.back);
  return <Sheet size="tall" material="solid"><Stack fill gap="s12">
    <SheetHeader capDisplayTitle title={journal.editTitle(name)} closeLabel={common.close} onClose={close} />
    <ScrollList data={[id]} bottomInset="none" variant="reading" renderItem={() => <Stack gap="s16">
      <AppText type="section" role="header">{journal.photo}</AppText>
      {photo && <><Photo source={{ uri: journalPhotoSource(photo) }} label={journal.photoLabel} privateLocal frameHeight="churchPhotoHeight" /><AppText tone="textQuiet">{journal.privatePhoto}</AppText></>}
      <ActionPair secondaryLabel={journal.take} mainLabel={photo ? journal.change : journal.choose} onSecondaryPress={() => pick('camera')} onMainPress={() => pick('library')} secondaryDisabled={busy} mainDisabled={busy} />
      {photo && <Button variant="text" label={journal.removePhoto} disabled={busy} onPress={removePhoto} />}
      <AppText type="section" role="header">{journal.date}</AppText>
      <DateWheel value={visitDateValue(date)} locale={language} label={`${journal.date}: ${visitDateLabel(date, language)}`} onChange={setDateValue} />
      <AppText type="section" role="header">{journal.note}</AppText>
      <LongTextField variant="grouped" value={note} onChangeText={setNote} label={journal.note} placeholder={journal.note} editable={!busy} />
      {error && <AppText role="alert">{error}</AppText>}
      <Button label={journal.save} onPress={save} busy={busy} disabled={busy} />
    </Stack>} />
  </Stack></Sheet>;
}
