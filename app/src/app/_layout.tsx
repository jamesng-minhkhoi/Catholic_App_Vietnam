import { useEffect } from 'react';
import { HankenGrotesk_400Regular, HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';

import { DataProvider } from '@/data/provider';
import { useTheme } from '@/theme/use-theme';

void SplashScreen.preventAutoHideAsync();

export const unstable_settings = { initialRouteName: '(tabs)' };

const shortSheets = ['text-settings', 'source/[id]', 'verse-actions', 'pick-date'];
const tallSheets = ['note/[id]', 'church/[id]/report', 'churches/place'];
const fullScreens = ['welcome', 'hours/[date]/[office]'];

function Pages() {
  const theme = useTheme();
  const page = { backgroundColor: theme.color.page };
  const sheet = { presentation: 'formSheet', sheetGrabberVisible: false, sheetCornerRadius: theme.radius.sheet } as const;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: page }}>
      <Stack.Screen name="(tabs)" />
      {shortSheets.map((name) => (
        <Stack.Screen key={name} name={name} options={{ ...sheet, sheetAllowedDetents: 'fitToContents' }} />
      ))}
      {tallSheets.map((name) => (
        <Stack.Screen key={name} name={name} options={{ ...sheet, sheetAllowedDetents: [1] }} />
      ))}
      {fullScreens.map((name) => (
        <Stack.Screen key={name} name={name} options={{ presentation: 'fullScreenModal' }} />
      ))}
    </Stack>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({ HankenGrotesk_400Regular, HankenGrotesk_500Medium });

  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <DataProvider>
      <Pages />
    </DataProvider>
  );
}
