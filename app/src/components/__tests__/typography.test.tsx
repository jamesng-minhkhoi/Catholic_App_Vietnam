import { renderHook } from '@testing-library/react-native';
import { useTheme } from '@/theme/use-theme';
import { readingStyle } from '@/primitives/app-text';

test('Source Serif 4 is restricted to the approved editorial roles', async () => {
  const { result } = await renderHook(() => useTheme());
  const { type } = result.current;
  const editorial = ['title', 'name', 'section', 'reading', 'dropCap', 'cardTitle'];
  for (const [role, style] of Object.entries(type)) {
    if (editorial.includes(role)) expect(style.fontFamily).toBe('SourceSerif4_400Regular');
    else expect(style.fontFamily).toMatch(/^HankenGrotesk_/);
  }
  expect(type.button.fontFamily).toBe('HankenGrotesk_500Medium');
  expect([type.title.fontSize, type.title.lineHeight]).toEqual([34, 44]);
  expect([type.reading.fontSize, type.reading.lineHeight]).toEqual([21, 35]);
  for (const step of [-1, 0, 1]) {
    expect(readingStyle(result.current, step).fontFamily).toBe('SourceSerif4_400Regular');
  }
});
