import { Stack } from 'expo-router';

/** Search opens in place, so the tab bar stays. */
export default function TabStackLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="search" options={{ animation: 'none' }} />
    </Stack>
  );
}
