import { router, useLocalSearchParams } from 'expo-router';
import { usePreferences } from '@/data/hooks/use-preferences';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { Row } from '@/components/row';
import { Empty } from '@/components/empty';
import { Group } from '@/primitives/group';
import { AppText } from '@/primitives/app-text';
import { PageFrame } from '@/primitives/page-frame';
import { Stack } from '@/primitives/stack';

export default function SettingsChoiceScreen() {
  const { choice } = useLocalSearchParams<{ choice: string }>();
  const words = useWords();
  const { common, settings, diocesePicker, language, textSize, e1 } = words;
  const prefs = usePreferences();
  const back = () => router.canGoBack() ? router.back() : router.replace('/settings');
  const title = { language: settings.language, theme: settings.pageColor, translation: settings.bibleTranslation, diocese: settings.diocese }[choice] ?? settings.title;
  const themes = [{ key: 'system' as const, title: settings.system }, { key: 'light' as const, title: textSize.light }, { key: 'dark' as const, title: textSize.dark }];
  return <PageFrame>
    <TopBar insetByParent backLabel={common.back} onBack={back} />
    <Stack gap="s20"><AppText type="title" role="header">{title}</AppText>
      {choice === 'language' ? <Stack gap="s12"><Group>
        <Row variant="choice" flag={e1.vietnamFlag} label={common.languageVietnamese} chosen={prefs.language === 'vi'} divider onPress={() => prefs.update({ language: 'vi' })} />
        <Row variant="choice" flag={e1.englishFlag} label={common.languageEnglish} chosen={prefs.language === 'en'} onPress={() => prefs.update({ language: 'en' })} />
      </Group><AppText tone="textQuiet">{language.note}</AppText></Stack> : choice === 'theme' ? <Group>{themes.map(option => <Row key={option.key} variant="choice" label={option.title}
        chosen={prefs.theme === option.key} onPress={() => prefs.update({ theme: option.key })} divider />)}</Group> : choice === 'diocese' ?
        <Stack gap="s12"><Group><Row variant="value" label={settings.generalCalendar} /></Group><AppText>{diocesePicker.note}</AppText></Stack> :
        <Empty icon="info" title={common.unlicensedText} actionLabel={common.openSource} onAction={() => router.push('/sources')} />}
      {prefs.failed && <AppText>{settings.saveError}</AppText>}
    </Stack>
  </PageFrame>;
}
