import { expect, jest, offline, press, render, screen, test } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import { defaults } from '@/data/hooks/use-preferences';
import Welcome from '@/app/welcome';
import { Dimensions, Platform, StyleSheet } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

test.each([
  [1, 'en', 'Continue', 'Get started', 'Choose a date'],
  [1.5, 'en', 'Continue', 'Get started', 'Choose a date'],
  [3.5, 'fr', 'Continuer', 'Commencer', 'Choisissez une date'],
] as const)('at %s× the demo stays fixed and the single action follows the footer breakpoint', async (
  fontScale, language, next, start, body
) => {
  const dimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({ ...Dimensions.get('window'), fontScale });
  try {
    const repositories = createSampleRepositories();
    await repositories.preferences.save({ ...defaults, language });
    await render(
      <SafeAreaInsetsContext.Provider value={{ top: 0, bottom: 0, left: 0, right: 0 }}>
        <DataProvider repositories={repositories} network={offline()}><Welcome /></DataProvider>
      </SafeAreaInsetsContext.Provider>
    );
    const scroll = screen.getByTestId('welcome-scroll');
    const weekday = screen.getByText(language === 'fr' ? 'lun.' : 'Mon', { includeHiddenElements: true });
    expect(weekday.props.maxFontSizeMultiplier).toBe(1);
    expect(weekday.props.adjustsFontSizeToFit).toBe(false);
    const year = screen.getByText('2027', { includeHiddenElements: true });
    expect(year.props.maxFontSizeMultiplier).toBe(1);
    expect(screen.getByRole('header').props.maxFontSizeMultiplier).toBe(2);
    expect(screen.getByText(new RegExp(body)).props.maxFontSizeMultiplier).toBeUndefined();
    for (const [page, label] of [next, next, start].entries()) {
      if (page === 1) {
        const controls = screen.getAllByRole('button', { name: /sample text size|texte de l’exemple/ });
        expect(controls).toHaveLength(2);
        for (const control of controls) {
          expect(StyleSheet.flatten(control.props.style).minHeight).toBeGreaterThanOrEqual(Platform.OS === 'android' ? 48 : 44);
        }
      }
      expect(scroll).toContainElement(screen.getByRole('header'));
      const action = screen.getByText(label, { includeHiddenElements: true });
      if (fontScale >= 1.5) expect(scroll).not.toContainElement(action);
      else expect(scroll).toContainElement(action);
      expect(action.props.maxFontSizeMultiplier).toBeUndefined();
      expect(action.props.numberOfLines).toBeUndefined();
      await press(label);
    }
    expect((await repositories.preferences.load()).welcomeSeen).toBe(true);
  } finally {
    dimensions.mockRestore();
  }
});

test('large text keeps a failed save alert next to the pinned action', async () => {
  const dimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({ ...Dimensions.get('window'), fontScale: 3 });
  try {
    const repositories = createSampleRepositories();
    jest.spyOn(repositories.preferences, 'save').mockRejectedValueOnce(new Error());
    await render(
      <SafeAreaInsetsContext.Provider value={{ top: 0, bottom: 0, left: 0, right: 0 }}>
        <DataProvider repositories={repositories} network={offline()}><Welcome /></DataProvider>
      </SafeAreaInsetsContext.Provider>
    );
    await press('Tiếp tục');
    await press('Tiếp tục');
    await press('Bắt đầu');
    const scroll = screen.getByTestId('welcome-scroll');
    expect(screen.getByRole('alert')).toHaveTextContent('Không lưu được cài đặt, thử lại');
    expect(scroll).not.toContainElement(screen.getByRole('alert'));
    expect(screen.getByRole('button', { name: 'Bắt đầu' })).toBeOnTheScreen();
    await press('Bắt đầu');
    expect((await repositories.preferences.load()).welcomeSeen).toBe(true);
  } finally {
    dimensions.mockRestore();
  }
});
