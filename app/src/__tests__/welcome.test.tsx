import { act, createMemoryStorage, expect, jest, offline, press, render, screen, test } from '@/data/hooks/day-test-utils';
import { createSampleRepositories, DataProvider } from '@/data/hooks';
import { defaults, usePreferences } from '@/data/hooks/use-preferences';
import { AppText } from '@/primitives/app-text';
import Welcome from '@/app/welcome';
import * as back from '@/services/back';
import * as motion from '@/theme/motion';
import { AccessibilityInfo, Dimensions, StyleSheet } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
const insets = { top: 0, bottom: 0, left: 0, right: 0 };

function expectType(text: ReturnType<typeof screen.getByText>, size: number, line: number) {
  const style = StyleSheet.flatten(text.props.style);
  expect([style.fontSize, style.lineHeight]).toEqual([size, line]);
}

function Entry() {
  const { welcomeSeen, ready } = usePreferences();
  if (!ready) return null;
  return welcomeSeen ? <AppText>{'Hôm nay'}</AppText> : <Welcome />;
}

function open(repositories = createSampleRepositories()) {
  return render(
    <SafeAreaInsetsContext.Provider value={insets}>
      <DataProvider repositories={repositories} network={offline()}><Entry /></DataProvider>
    </SafeAreaInsetsContext.Provider>
  );
}

test('offline route, settled reduced motion, local stepper and fresh launch', async () => {
  const storage = createMemoryStorage();
  const repositories = createSampleRepositories(storage);
  const prefs = { ...defaults, theme: 'dark', textStep: -1 } as const;
  await repositories.preferences.save(prefs);
  const save = jest.spyOn(repositories.preferences, 'save');
  const days = jest.spyOn(repositories.days, 'getDay');
  const churches = jest.spyOn(repositories.churches, 'list');
  const first = await open(repositories);
  expectType(screen.getByRole('header', { name: 'Biết hôm nay lễ gì, 1/3' }), 34, 44);
  expect(screen.getByRole('image', { name: /2027.*Thánh Basiliô Cả và Thánh Grêgôriô Nadien.*Áo lễ trắng/ })).toBeOnTheScreen();
  expect(screen.getAllByRole('button')).toHaveLength(2);
  await press('Tiếp tục');
  expect(screen.getByText('Đọc Lời Chúa rõ hơn')).toBeOnTheScreen();
  expectType(screen.getByText(/Xin cho ngày mới/, { includeHiddenElements: true }), 25, 38);
  await press('Giảm cỡ chữ mẫu');
  expectType(screen.getByText(/Xin cho ngày mới/, { includeHiddenElements: true }), 21, 34);
  await press('Tăng cỡ chữ mẫu');
  expectType(screen.getByText(/Xin cho ngày mới/, { includeHiddenElements: true }), 25, 38);
  await press('Tiếp tục');
  expect(screen.getByText('Tìm nhà thờ để đi lễ')).toBeOnTheScreen();
  expectType(screen.getByText('Minh hoạ · Dữ liệu mẫu'), 15, 21);
  expect(screen.getByRole('image', { name: /giáo xứ mẫu.*Mẫu A.*Chưa xác minh giờ lễ.*Mẫu B.*Chưa xác minh giờ lễ/ })).toBeOnTheScreen();
  expect(screen.queryAllByText(/^(17:30|18:00)$/)).toHaveLength(0);
  expect(screen.getAllByRole('button')).toHaveLength(2);
  expect(days).not.toHaveBeenCalled();
  expect(churches).not.toHaveBeenCalled();
  expect(save).not.toHaveBeenCalled();
  await press('Bắt đầu');
  expect(screen.getByText('Hôm nay')).toBeOnTheScreen();
  expect(await repositories.preferences.load()).toEqual({ ...prefs, welcomeSeen: true });
  await first.unmount();
  await open(createSampleRepositories(storage));
  expect(screen.getByText('Hôm nay')).toBeOnTheScreen();
});

test('completion failure remains on last slide and retries', async () => {
  const repositories = createSampleRepositories();
  jest.spyOn(repositories.preferences, 'save').mockRejectedValueOnce(new Error());
  await open(repositories);
  await press('Tiếp tục');
  await press('Tiếp tục');
  await press('Bắt đầu');
  expect(screen.getByRole('alert')).toHaveTextContent('Không lưu được cài đặt, thử lại');
  expect(await repositories.preferences.load()).toEqual(defaults);
  await press('Bắt đầu');
  expect(screen.getByText('Hôm nay')).toBeOnTheScreen();
});

test('Back steps through slides and first-page skip still dismisses on write failure', async () => {
  const handler = jest.spyOn(back, 'onBack');
  const repositories = createSampleRepositories();
  jest.spyOn(repositories.preferences, 'save').mockRejectedValue(new Error());
  await open(repositories);
  const goBack = () => act(async () => { handler.mock.calls.at(-1)?.[0](); });
  await press('Tiếp tục');
  await press('Tiếp tục');
  await goBack();
  expect(screen.getByText('Đọc Lời Chúa rõ hơn')).toBeOnTheScreen();
  await goBack();
  expect(screen.getByText('Biết hôm nay lễ gì')).toBeOnTheScreen();
  await goBack();
  expect(screen.getByText('Hôm nay')).toBeOnTheScreen();
  handler.mockRestore();
});

test.each([
  ['en', 'See today’s feast', 'Continue', 'Sample text', 'Skip'],
  ['fr', 'La fête du jour', 'Continuer', 'Exemple de texte', 'Passer'],
] as const)('uses saved %s and preserves settings on skip', async (language, title, next, label, skip) => {
  const repositories = createSampleRepositories();
  const prefs = { ...defaults, language, textStep: 1 };
  await repositories.preferences.save(prefs);
  await open(repositories);
  expect(screen.getByText(title)).toBeOnTheScreen();
  await press(next);
  expect(screen.getByRole('image', { name: new RegExp(label) })).toBeOnTheScreen();
  await press(skip);
  expect(await repositories.preferences.load()).toEqual({ ...prefs, welcomeSeen: true });
});

test('each demonstration starts on entry, even after a fast next', async () => {
  const reduced = jest.spyOn(motion, 'useReducedMotionSafe').mockReturnValue(false);
  await open();
  const tick = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });
  await tick(749);
  await press('Tiếp tục');
  await tick(749);
  expect(screen.getByRole('button', { name: 'Tăng cỡ chữ mẫu' })).toBeEnabled();
  await tick(1);
  expect(screen.getByRole('button', { name: 'Giảm cỡ chữ mẫu' })).toBeEnabled();
  await press('Tiếp tục');
  const hidden = { includeHiddenElements: true };
  expect(screen.queryByText('giáo xứ mẫu', hidden)).toBeNull();
  await tick(750);
  expect(screen.getByText('giáo xứ mẫu', hidden)).toBeOnTheScreen();
  reduced.mockRestore();
});

test('double text and reduced transparency keep the reader controls and exit available', async () => {
  const dimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({ ...Dimensions.get('window'), fontScale: 2 });
  const solid = jest.spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled').mockResolvedValue(true);
  try {
    await open();
    await press('Tiếp tục');
    const reading = screen.getByText(/Xin cho ngày mới/, { includeHiddenElements: true });
    expect([reading.props.allowFontScaling, reading.props.maxFontSizeMultiplier]).toEqual([true, 1]);
    expectType(reading, 25, 38);
    await press('Giảm cỡ chữ mẫu');
    expectType(screen.getByText(/Xin cho ngày mới/, { includeHiddenElements: true }), 21, 34);
    await press('Tiếp tục');
    expect(screen.getByText('Tìm nhà thờ để đi lễ').props.numberOfLines).toBeUndefined();
    expect(solid).toHaveBeenCalled();
    await press('Bỏ qua');
    expect(screen.getByText('Hôm nay')).toBeOnTheScreen();
  } finally {
    dimensions.mockRestore();
    solid.mockRestore();
  }
});
