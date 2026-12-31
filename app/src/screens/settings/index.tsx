import { router } from 'expo-router';
import { usePreferences } from '@/data/hooks/use-preferences';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Row } from '@/components/row';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { AppText } from '@/primitives/app-text';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';

export default function SettingsScreen() {
  const { common, settings, textSize } = useWords();
  const prefs = usePreferences();
  const back = () => router.canGoBack() ? router.back() : router.replace('/more');
  const themeLabel = prefs.theme === 'system' ? settings.system : prefs.theme === 'light' ? textSize.light : textSize.dark;
  const openChoice = (choice: string) => router.push({ pathname: '/settings/[choice]', params: { choice } });
  return <PageFrame>
    <TopBar insetByParent backLabel={common.back} onBack={back} />
    <ScrollList variant="reading" bottomInset="none" data={[settings.title]} renderItem={title => <Stack gap="s20">
      <AppText type="title" role="header">{title}</AppText>
      <Group>
        <Row label={common.fontSize} onPress={() => router.push('/text-settings')} divider />
        <Row label={settings.pageColor} value={themeLabel} onPress={() => openChoice('theme')} divider />
        <Row label={settings.language} value={prefs.language === 'vi' ? common.languageVietnamese : common.languageEnglish} onPress={() => openChoice('language')} />
      </Group>
      <Group>
        <Row label={settings.bibleTranslation} onPress={() => openChoice('translation')} divider />
        <Row label={settings.diocese} value={settings.generalCalendar} onPress={() => openChoice('diocese')} />
      </Group>
      <Group>
        <Row label={settings.reminders} onPress={() => router.push('/settings/reminders')} divider />
        <Row label={settings.downloadedContent} onPress={() => router.push('/settings/downloads')} divider />
        <Row label={settings.yourData} onPress={() => router.push('/settings/data')} />
      </Group>
    </Stack>} />
  </PageFrame>;
}
