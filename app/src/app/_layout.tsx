import { useEffect } from 'react';
import { HankenGrotesk_400Regular, HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk';
import { useFonts } from 'expo-font';
import { router, SplashScreen, Stack, usePathname } from 'expo-router';

import { LanguageContext } from '@/i18n/use-words';
import { DataProvider, phoneStorage, usePreferences, useReminderNavigation } from '@/data/provider';
import { ThemeScope, useTheme } from '@/theme/use-theme';

import { useGuideRouteGuard } from '@/primitives/parts/use-guide-flow';

void SplashScreen.preventAutoHideAsync();

export const unstable_settings = { initialRouteName: '(tabs)' };

const glassSheets = ['text-settings', 'source/[id]', 'verse-actions'];
const solidSheets = ['pick-date'];
const tallSheets = ['note/[id]', 'church/[id]/report', 'church/[id]/journal/edit', 'churches/place'];
const fullScreens = ['hours/[date]/[office]'];

const FILTER_SHEET_SMALL_DETENT = 0.69;
function isFilterListPage(params: unknown): boolean {
  if (!params || typeof params !== 'object' || !('page' in params)) return false;
  return params.page === 'place' || params.page === 'diocese';
}
// Every page is named here: a page left out stays open to readers who have not seen the welcome page.
const pushed = ['bible/[book]/index', 'bible/[book]/[chapter]', 'church/[id]/index', 'church/[id]/journal/gallery', 'churches/map', 'day/[date]', 'dev-parts', 'feasts',
  'feedback', 'hours/index', 'prayers/index', 'prayers/[id]', 'readings/[date]', 'saved', 'settings/index', 'settings/[choice]',
  'settings/data', 'settings/downloads', 'settings/reminders', 'sources', 'support'];

function openReminder(target: '/' | '/hours') { router.navigate(target); }

function Pages() {
  const { welcomeSeen } = usePreferences();
  useGuideRouteGuard(usePathname());
  useReminderNavigation(welcomeSeen, openReminder);
  const theme = useTheme();
  const page = { backgroundColor: theme.color.page };
  const clear = { backgroundColor: theme.color.transparent };
  const sheet = { presentation: 'formSheet', sheetGrabberVisible: false, sheetCornerRadius: theme.radius.sheet } as const;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: page }}>
      <Stack.Protected guard={!welcomeSeen}>
        <Stack.Screen name="welcome" />
      </Stack.Protected>
      <Stack.Protected guard={welcomeSeen}>
      <Stack.Screen name="(tabs)" />
      {pushed.map((name) => <Stack.Screen key={name} name={name} />)}
      {glassSheets.map((name) => (
        <Stack.Screen key={name} name={name} options={{ ...sheet, sheetAllowedDetents: 'fitToContents', contentStyle: clear }} />
      ))}
      {solidSheets.map((name) => (
        <Stack.Screen key={name} name={name} options={{ ...sheet, sheetAllowedDetents: 'fitToContents' }} />
      ))}
      {tallSheets.map((name) => (
        <Stack.Screen key={name} name={name} options={{ ...sheet, sheetAllowedDetents: [1] }} />
      ))}
      <Stack.Screen name="churches/filter" options={({ route }) => ({
        ...sheet,
        sheetAllowedDetents: isFilterListPage(route.params) ? [1] : [FILTER_SHEET_SMALL_DETENT, 1],
        sheetInitialDetentIndex: 0,
      })} />
      {fullScreens.map((name) => (
        <Stack.Screen key={name} name={name} options={{ presentation: 'fullScreenModal' }} />
      ))}
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    HankenGrotesk_400Regular, HankenGrotesk_500Medium,
    SourceSerif4_400Regular: require('../../assets/fonts/source-serif-4/SourceSerif4-Regular.ttf'),
    SourceSerif4_500Medium: require('../../assets/fonts/source-serif-4/SourceSerif4-Medium.ttf'),
  });

  if (!loaded && !error) return null;
  return <DataProvider storage={phoneStorage} churchPreview><ReadyPages /></DataProvider>;
}

function ReadyPages() {
  const { ready, theme, language } = usePreferences();
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <LanguageContext.Provider value={language}>
      <ThemeScope mode={theme}><Pages /></ThemeScope>
    </LanguageContext.Provider>
  );
}
