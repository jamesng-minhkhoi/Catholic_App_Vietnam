import { useState } from 'react';
import type { ReminderTime } from '@/data/hooks/use-reminders';
import { router } from 'expo-router';
import { useReminderSettings, timeDate } from '@/data/hooks/use-reminders';
import { usePreferences } from '@/data/hooks/use-preferences';
import { useWords } from '@/i18n/use-words';
import { Row } from '@/components/row';
import { TopBar } from '@/components/top-bar';
import { AppText } from '@/primitives/app-text';
import { PageFrame } from '@/primitives/page-frame';
import { Stack } from '@/primitives/stack';
import { Group } from '@/primitives/group';
import { ScrollList } from '@/primitives/scroll-list';
import { DateWheel } from '@/primitives/date-wheel';
import { Spinner } from '@/primitives/spinner';
import { Button } from '@/primitives/button';

type Editing = 'daily_reading' | 'night_prayer' | 'quietStart' | 'quietEnd';

function useReminderEditor() {
  const state = useReminderSettings();
  const { reminders } = useWords();
  const [editing, edit] = useState<Editing>();
  const [draft, setDraft] = useState(new Date());
  const [quietStart, setQuietStart] = useState<ReminderTime>();
  const labels = { daily_reading: reminders.dailyReading, night_prayer: reminders.nightPrayer };
  const data = state.data;
  function titleFor(kind: keyof typeof labels) {
    return data?.privateLockScreen ? reminders.notificationTitle : labels[kind];
  }
  function begin(key: Editing) {
    if (!data) return;
    const time = key === 'quietStart' ? data.quietHours.start : key === 'quietEnd' ? data.quietHours.end : data[key].time;
    edit(key); setDraft(timeDate(time));
  }
  async function finish() {
    if (!data || !editing) return;
    const time = { hour: draft.getHours(), minute: draft.getMinutes() };
    if (editing === 'quietStart') { setQuietStart(time); begin('quietEnd'); return; }
    else if (editing === 'quietEnd') await state.changeQuietHours({ start: quietStart ?? data.quietHours.start, end: time });
    else await state.change(editing, data[editing].enabled, time, titleFor(editing));
    edit(undefined);
  }
  return { ...state, editing, draft, setDraft, begin, finish, labels, titleFor };
}

export default function RemindersScreen() {
  const { common, reminders } = useWords();
  const { language } = usePreferences();
  const state = useReminderEditor();
  const back = () => router.canGoBack() ? router.back() : router.replace('/settings');
  const options = [{ key: 'daily_reading' as const, label: reminders.dailyReading }, { key: 'night_prayer' as const, label: reminders.nightPrayer }];
  const data = state.data;
  return <PageFrame><TopBar insetByParent backLabel={common.back} onBack={back} />
    <Stack gap="s20" fill><AppText type="title" role="header">{reminders.title}</AppText>
      {!data ? <Spinner /> : <ScrollList variant="reading" bottomInset="none" data={[data]} renderItem={item => <Stack gap="s16">
        <Group>{options.map(option => <Row key={option.key} variant="switch" label={option.label} detail={state.clockLabel(item[option.key].time)} switchValue={item[option.key].enabled}
            disabled={state.busy} onPress={() => state.begin(option.key)} divider
            onSwitchChange={enabled => state.change(option.key, enabled, item[option.key].time, state.titleFor(option.key))} />)}
          <Row variant="switch" label={reminders.greatFeast} disabled switchValue={false} divider />
          <Row variant="switch" label={reminders.mass} disabled switchValue={false} />
        </Group>
        <AppText tone="textQuiet">{reminders.massNote}</AppText>
        <Group>
          <Row variant="switch" label={reminders.quietLockScreen} detail={reminders.prayerCopy} divider switchValue={item.privateLockScreen}
            disabled={state.busy} onSwitchChange={value => state.changePrivacy(value, reminders.notificationTitle, state.labels)} />
          <Row label={reminders.quietHours} detail={reminders.quietHoursRange(state.clockLabel(item.quietHours.start), state.clockLabel(item.quietHours.end))}
            onPress={() => state.begin('quietStart')} />
        </Group>
        {state.editing && <Stack gap="s8"><DateWheel mode="time" value={state.draft} label={reminders.title} locale={language} onChange={state.setDraft} />
          <Button label={common.done} onPress={state.finish} disabled={state.busy} /></Stack>}
        {state.error && <AppText tone="textQuiet">{state.error === 'quiet' ? reminders.quietConflict : state.error === 'denied' ? reminders.denied : common.actionFailed}</AppText>}
        {state.error === 'denied' && <Row label={common.openSettings} onPress={state.openSettings} />}
      </Stack>} />}
    </Stack>
  </PageFrame>;
}
