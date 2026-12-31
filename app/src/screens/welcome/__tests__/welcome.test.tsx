import { expect, fireEvent, jest, offline, press, render, screen, test, StyleSheet } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import { defaults, usePreferences } from '@/data/hooks/use-preferences';
import { AppText } from '@/primitives/app-text';
import Welcome from '../index';

export function WelcomeTest() {
  const { welcomeSeen } = usePreferences();
  return welcomeSeen ? <AppText>{'Hôm nay'}</AppText> : <Welcome />;
}

test('offline choices update preview and save before opening today', async () => {
  const repositories = createSampleRepositories();
  await render(<DataProvider repositories={repositories} network={offline()}><WelcomeTest /></DataProvider>);
  expect(screen.getByText('Chọn rồi đọc ngay')).toBeOnTheScreen();
  await fireEvent(screen.getByRole('adjustable'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
  expect(StyleSheet.flatten(screen.getByText('Bài đọc sẽ hiện với cỡ chữ này.').props.style).fontSize).toBe(22);
  await fireEvent.press(screen.getByRole('radio', { name: 'English' }));
  await press('Continue');
  expect(screen.getByText('Hôm nay')).toBeOnTheScreen();
  expect(await repositories.preferences.load()).toMatchObject({ language: 'en', welcomeSeen: true, textStep: 1 });
});

test('missing photo and write failure still allow skipping', async () => {
  const repositories = createSampleRepositories();
  jest.spyOn(repositories.days, 'getDay').mockRejectedValue(new Error());
  const save = jest.spyOn(repositories.preferences, 'save').mockRejectedValue(new Error());
  await render(<DataProvider repositories={repositories}><WelcomeTest /></DataProvider>);
  await press('Tiếp tục');
  expect(screen.getByText('Không lưu được cài đặt, thử lại')).toBeOnTheScreen();
  await press('Bỏ qua');
  expect(save).toHaveBeenLastCalledWith({ ...defaults, welcomeSeen: true });
  expect(screen.getByText('Hôm nay')).toBeOnTheScreen();
});

test('French previews immediately and Continue saves the choice', async () => {
  const repositories = createSampleRepositories();
  await render(<DataProvider repositories={repositories}><WelcomeTest /></DataProvider>);
  await fireEvent.press(screen.getByRole('radio', { name: 'Français (bản xem trước)' }));
  expect(screen.getByText(/La Bible, les lectures et les prières restent en vietnamien/)).toBeOnTheScreen();
  expect(screen.getByRole('radio', { name: 'Français (aperçu)', checked: true })).toBeOnTheScreen();
  await press('Continuer');
  expect(await repositories.preferences.load()).toMatchObject({ language: 'fr', welcomeSeen: true });
});
