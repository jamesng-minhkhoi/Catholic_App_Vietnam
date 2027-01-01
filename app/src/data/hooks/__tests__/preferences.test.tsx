import { act, renderHook } from '@testing-library/react-native';
import { expect, jest, test } from '@jest/globals';
import type { ReactNode } from 'react';
import { createMemoryStorage } from '../../../services/storage';
import { DataProvider, useRepositories } from '../../provider';
import { defaults, usePreferences } from '../use-preferences';
import { useWelcome } from '../use-welcome';
import { dispatchGuide, getGuideStep } from '@/primitives/parts/guide-context';
import { preferencesRepository } from '../../repositories/preferences-repository';

test.each(['', '{', 'null', 'false', '{"language":"fr-FR","welcomeSeen":"true","theme":1,"textStep":999}'])(
  'invalid preferences fall back: %s', async preferences => {
    const storage = createMemoryStorage({ preferences });
    expect(await preferencesRepository(storage).load()).toEqual(defaults);
  });

test.each(['FR', ' fr ', 'de', null, 1, ['fr'], { code: 'fr' }])(
  'rejects malformed language %j without resetting other preferences', async language => {
    const preferences = JSON.stringify({ language, welcomeSeen: true, theme: 'dark' });
    const storage = createMemoryStorage({ preferences });
    expect(await preferencesRepository(storage).load()).toEqual({ ...defaults, welcomeSeen: true, theme: 'dark' });
  });

test('read errors do not block startup and failed writes leave live settings usable', async () => {
  const storage = createMemoryStorage();
  jest.spyOn(storage, 'getItem').mockRejectedValue(new Error());
  jest.spyOn(storage, 'setItem').mockRejectedValue(new Error());
  const { result } = await renderHook(usePreferences, {
    wrapper: ({ children }) => <DataProvider storage={storage}>{children}</DataProvider>,
  });
  expect(result.current).toMatchObject({ ...defaults, ready: true });
  await act(() => result.current.update({ theme: 'dark' }));
  expect(result.current).toMatchObject({ theme: 'dark', failed: true });
});

test('fresh provider restores changes including both bookmark lists', async () => {
  const storage = createMemoryStorage();
  function wrapper({ children }: { children: ReactNode }) {
    return <DataProvider storage={storage}>{children}</DataProvider>;
  }
  const initial = await renderHook(() => ({ prefs: usePreferences(), ...useRepositories() }), { wrapper });
  const prefs = { theme: 'dark', textStep: 1, language: 'en', welcomeSeen: true } as const;
  await act(() => initial.result.current.prefs.update(prefs));
  expect(initial.result.current.prefs).toMatchObject(prefs);
  const saved = initial.result.current.saved;
  const bookmarks = { readingIds: ['reading-2027-01-01'], dayIds: ['2027-01-01'] };
  await saved.replace({ ...await saved.getSaved(), ...bookmarks });
  await initial.unmount();
  const next = await renderHook(() => ({ prefs: usePreferences(), ...useRepositories() }), { wrapper });
  expect(next.result.current.prefs).toMatchObject(prefs);
  expect(await next.result.current.saved.getSaved()).toMatchObject(bookmarks);
});

test('a failed skip stays dismissed when the next size change succeeds', async () => {
  const storage = createMemoryStorage();
  jest.spyOn(storage, 'setItem').mockRejectedValueOnce(new Error());
  const { result } = await renderHook(usePreferences, {
    wrapper: ({ children }) => <DataProvider storage={storage}>{children}</DataProvider>,
  });
  await act(() => result.current.update({ ...defaults, welcomeSeen: true }, true));
  expect(result.current).toMatchObject({ welcomeSeen: true, failed: true });
  await act(() => result.current.larger());
  expect(result.current).toMatchObject({ welcomeSeen: true, textStep: 1, failed: false });
  expect(await preferencesRepository(storage).load()).toMatchObject({ welcomeSeen: true, textStep: 1 });
});


test.each(['finish', 'skip', 'failed'] as const)('onboarding guide only starts after confirmed save: %s', async mode => {
  dispatchGuide({ type: 'dismiss' });
  const storage = createMemoryStorage();
  if (mode === 'failed') jest.spyOn(storage, 'setItem').mockRejectedValueOnce(new Error());
  const { result, unmount } = await renderHook(useWelcome, {
    wrapper: ({ children }) => <DataProvider storage={storage}>{children}</DataProvider>,
  });
  try {
    if (mode === 'skip') await act(async () => { await result.current.skipWelcome(); });
    else {
      await act(async () => { await result.current.submit(); });
      await act(async () => { await result.current.submit(); });
      await act(async () => { await result.current.submit(); });
    }
    expect(getGuideStep()).toBe(mode === 'finish' ? 1 : 0);
    expect((await preferencesRepository(storage).load()).welcomeSeen).toBe(mode !== 'failed');
  } finally {
    dispatchGuide({ type: 'dismiss' });
    await unmount();
  }
});
