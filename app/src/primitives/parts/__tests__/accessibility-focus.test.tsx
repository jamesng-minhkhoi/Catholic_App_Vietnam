import { expect, jest, test } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { useAccessibilityFocus, useAnnounceText } from '../use-accessibility-focus';

test('focus is sent only after the requested target mounts and does not repeat on unrelated renders', async () => {
  jest.useFakeTimers();
  const focus = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => undefined);
  try {
    const hook = await renderHook<ReturnType<typeof useAccessibilityFocus>, boolean>(useAccessibilityFocus, { initialProps: false });
    const host = {} as Parameters<typeof AccessibilityInfo.sendAccessibilityEvent>[0];
    hook.result.current.current = host;
    await act(() => { jest.advanceTimersByTime(20); });
    expect(focus).not.toHaveBeenCalled();
    await hook.rerender(true);
    await act(() => { jest.advanceTimersByTime(20); });
    expect(focus).toHaveBeenCalledWith(host, 'focus');
    await hook.rerender(true);
    await act(() => { jest.advanceTimersByTime(20); });
    expect(focus).toHaveBeenCalledTimes(1);
  } finally { focus.mockRestore(); jest.useRealTimers(); }
});

test('iOS error text is announced only with the native screen reader enabled', async () => {
  const enabled = jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
  try {
    const hook = await renderHook<void, string | undefined>(useAnnounceText, { initialProps: undefined });
    await hook.rerender('Lỗi kết nối');
    expect(announce).toHaveBeenCalledWith('Lỗi kết nối');
    enabled.mockResolvedValue(false);
    await hook.rerender('Lỗi khác');
    expect(announce).toHaveBeenCalledTimes(1);
  } finally { enabled.mockRestore(); announce.mockRestore(); }
});
