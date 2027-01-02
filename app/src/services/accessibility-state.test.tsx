import { expect, jest, test } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { useScreenReaderStatus } from './accessibility-state';

test('native reader change wins over a late initial query and shares one subscription', async () => {
  let resolve!: (value: boolean) => void;
  let changed!: (value: boolean) => void;
  const remove = jest.fn();
  const query = jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockImplementation(() => new Promise(done => { resolve = done; }));
  const subscribe = jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, callback) => {
    changed = callback as (value: boolean) => void;
    return { remove };
  });
  try {
    const a = await renderHook(useScreenReaderStatus);
    const b = await renderHook(useScreenReaderStatus);
    expect(a.result.current).toBeNull();
    expect(subscribe).toHaveBeenCalledTimes(1);
    await act(() => changed(true));
    expect(a.result.current).toBe(true);
    expect(b.result.current).toBe(true);
    await act(() => resolve(false));
    expect(a.result.current).toBe(true);
    await act(() => changed(false));
    expect(b.result.current).toBe(false);
    await a.unmount();
    expect(remove).not.toHaveBeenCalled();
    await b.unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  } finally { query.mockRestore(); subscribe.mockRestore(); }
});
