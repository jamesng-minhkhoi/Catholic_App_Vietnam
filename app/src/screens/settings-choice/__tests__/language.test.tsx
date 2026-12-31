import { createMemoryStorage, expect, fireEvent, nav, params, press, render, screen, test } from '@/data/hooks/day-test-utils';
import { DataProvider } from '@/data/hooks';
import { usePreferences } from '@/data/hooks/use-preferences';
import { LanguageContext } from '@/i18n/use-words';
import Settings from '../../settings';
import SettingsChoice from '../index';

export function LanguageTest({ picker }: { picker: boolean }) {
  const { ready, language } = usePreferences();
  return ready ? <LanguageContext.Provider value={language}>
    {picker ? <SettingsChoice /> : <Settings />}
  </LanguageContext.Provider> : null;
}

test('Settings switches languages immediately and restores French after restart', async () => {
  const storage = createMemoryStorage();
  await render(<DataProvider storage={storage}><LanguageTest picker={false} /></DataProvider>);
  await press(/Ngôn ngữ/);
  expect(nav.push).toHaveBeenCalledWith({ pathname: '/settings/[choice]', params: { choice: 'language' } });
  params.mockReturnValue({ choice: 'language' });
  await screen.rerender(<DataProvider storage={storage}><LanguageTest picker /></DataProvider>);
  const choose = (name: string) => fireEvent.press(screen.getByRole('radio', { name }));
  await choose('English');
  expect(screen.getByText('Language')).toBeOnTheScreen();
  await choose('Français (preview)');
  expect(screen.getByText('Langue')).toBeOnTheScreen();
  await choose('Tiếng Việt');
  expect(screen.getByText('Ngôn ngữ')).toBeOnTheScreen();
  await choose('Français (bản xem trước)');
  await screen.unmount();
  await render(<DataProvider storage={storage}><LanguageTest picker={false} /></DataProvider>);
  expect(screen.getByText('Réglages')).toBeOnTheScreen();
  expect(screen.getByText('🇫🇷')).toBeOnTheScreen();
  expect(screen.getByText('Français (aperçu)')).toBeOnTheScreen();
});
