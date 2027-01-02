import { expect, test } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useAccessibleMapPreference, useChurchReturnFocus } from './use-church-list-focus';

test('screen reader activation replaces the map, requests list heading focus, and keeps list when disabled again', async () => {
  const hook = await renderHook<ReturnType<typeof useAccessibleMapPreference>, { focused: boolean; canMap: boolean; reader: boolean | null }>(({ focused, canMap, reader }) => useAccessibleMapPreference(focused, canMap, reader), {
    initialProps: { focused: true, canMap: true, reader: false as boolean | null },
  });
  expect(hook.result.current.showMap).toBe(true);
  await hook.rerender({ focused: true, canMap: false, reader: true });
  expect(hook.result.current.showMap).toBe(false);
  expect(hook.result.current.focusHeading).toBe(true);
  await hook.rerender({ focused: true, canMap: true, reader: false });
  expect(hook.result.current.showMap).toBe(false);
  expect(hook.result.current.focusHeading).toBe(false);
  await act(() => hook.result.current.setPreferList(false));
  expect(hook.result.current.showMap).toBe(true);
});

test('restores only a previously activated list result when assistive navigation returns from detail', async () => {
  const hook = await renderHook<ReturnType<typeof useChurchReturnFocus>, { focused: boolean; reader: boolean | null }>(({ focused, reader }) => useChurchReturnFocus(focused, reader), {
    initialProps: { focused: true, reader: true as boolean | null },
  });
  await act(() => hook.result.current.remember('church-a'));
  expect(hook.result.current.returnId).toBeUndefined();
  await hook.rerender({ focused: false, reader: true });
  await hook.rerender({ focused: true, reader: true });
  expect(hook.result.current.returnId).toBe('church-a');
  await hook.rerender({ focused: false, reader: false });
  await hook.rerender({ focused: true, reader: false });
  expect(hook.result.current.returnId).toBeUndefined();
});


test('direct route list request opens list even when native map is available', async () => {
  const hook = await renderHook<ReturnType<typeof useAccessibleMapPreference>, boolean>(requested => useAccessibleMapPreference(true, true, false, requested), { initialProps: true });
  expect(hook.result.current.showMap).toBe(false);
  await act(() => hook.result.current.setPreferList(false));
  expect(hook.result.current.showMap).toBe(true);
  await hook.rerender(false); await hook.rerender(true);
  expect(hook.result.current.showMap).toBe(false);
});
