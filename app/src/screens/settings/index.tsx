import { router } from 'expo-router';
import { useAppVersion } from '@/data/hooks/use-app-version';
import { useReminderPreferences } from '@/data/hooks/use-reminders';
import { useSource } from '@/data/hooks/use-sources';
import { usePreferences } from '@/data/hooks/use-preferences';
import { languageOptions, useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Row } from '@/components/row';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';
import { useGuideFlow } from '@/primitives/parts/use-guide-flow';

export default function SettingsScreen() {
  const words = useWords();
  const { common, settings, textSize, guide } = words;
  const flow = useGuideFlow();
  const prefs = usePreferences();
  const selected = languageOptions(words)[prefs.language];
  const version = useAppVersion();
  const reminderSettings = useReminderPreferences();
  const reminderCount = reminderSettings.data ? [reminderSettings.data.daily_reading, reminderSettings.data.night_prayer].filter(item => item.enabled).length : undefined;
  const edition = useSource('source-bible-sample');
  const sizeLabel = prefs.textStep === 0 ? settings.fontSizeMedium : prefs.textStep < 0 ? common.fontSmaller : common.fontLarger;
  const back = () => router.canGoBack() ? router.back() : router.replace('/more');
  const themeLabel = prefs.theme === 'system' ? settings.system : prefs.theme === 'light' ? textSize.light : textSize.dark;
  const openChoice = (choice: string) => router.push({ pathname: '/settings/[choice]', params: { choice } });
  return <PageFrame>
    <TopBar insetByParent backLabel={common.back} onBack={back} />
    <ScrollList variant="reading" bottomInset="none" data={[settings.title]} renderItem={title => <Stack gap="s20">
      <AppText type="title" role="header">{title}</AppText>
      <Group>
        <Row label={common.fontSize} value={sizeLabel} onPress={() => router.push('/text-settings')} divider />
        <Row label={settings.pageColor} value={themeLabel} onPress={() => openChoice('theme')} divider />
        <Row label={settings.bibleTranslation} value={edition.data?.editionVi} onPress={() => openChoice('translation')} />
      </Group>
      <Group>
        <Row variant="language" flag={selected.flag} label={settings.language} value={selected.label} onPress={() => openChoice('language')} divider />
        <Row label={settings.diocese} value={settings.generalCalendar} onPress={() => openChoice('diocese')} />
      </Group>
      <Group>
        <Row label={settings.reminders} value={reminderCount === undefined ? undefined : reminderCount ? settings.remindersOn(reminderCount) : common.off} onPress={() => router.push('/settings/reminders')} divider />
        <Row label={settings.downloadedContent} onPress={() => router.push('/settings/downloads')} divider />
        <Row label={settings.yourData} onPress={() => router.push('/settings/data')} />
      </Group>
      <Group><Row label={guide.open} onPress={() => { flow.start(); router.dismissAll(); router.navigate('/'); }} /></Group>
      {version && <AppText type="label" tone="textQuiet">{settings.footer(version)}</AppText>}
    </Stack>} />
  </PageFrame>;
}
