import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import Constants from 'expo-constants';
import { useFocusEffect } from 'expo-router';
import { useScreenReaderStatus } from '@/services/accessibility-state';
import { ReadAloudController, speechRates, type SpeechRate, type SpeechState, type SpeechUnit } from '@/services/read-aloud-controller';
import { findLocalVietnameseVoice, speakLocal, stopLocalSpeech, watchSpeechSafety, openVoiceSettings } from '@/services/read-aloud-native';
import { canReadAloud, canReadAloudDevelopmentFixture } from '../repositories/read-aloud-permission';
import { useSource } from './use-sources';
import { usePreferences } from './use-preferences';

const controller = new ReadAloudController({ voice: findLocalVietnameseVoice, monitor: watchSpeechSafety, speak: speakLocal, stop: stopLocalSpeech });

function useReadAloudRights(sourceId: string | undefined, textAvailable: boolean, textIsSample: boolean, count: number) {
  const source = useSource(sourceId ?? '');
  const rights = { sourceId: sourceId ?? '', textAvailable, textIsSample, source: source.data };
  const allowed = canReadAloud(rights) ||
    canReadAloudDevelopmentFixture(rights, process.env.EXPO_PUBLIC_READ_ALOUD_PREVIEW === '1', Constants.expoConfig?.extra?.betaFixtureBuild === true);
  return { permitted: count > 0 && allowed, rightsLoading: source.status === 'loading' };
}
function useSpeechLife(contentKey: string, permitted: boolean) {
  const readerEnabled = useScreenReaderStatus();
  const [state, set] = useState<SpeechState>({ phase: 'idle', index: 0 });
  const focus = useRef(false);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearPending = useCallback(() => { if (pending.current !== null) clearTimeout(pending.current); pending.current = null; }, []);
  const stop = useCallback(() => { clearPending(); if (focus.current) controller.stop(); }, [clearPending]);
  const activeKey = useRef(contentKey);
  useFocusEffect(useCallback(() => {
    if (activeKey.current !== contentKey) controller.stop();
    activeKey.current = contentKey;
    focus.current = true;
    const unsubscribe = controller.subscribe(set);
    const foreground = AppState.addEventListener('change', next => { if (next !== 'active') controller.stop(); });
    return () => { clearPending(); controller.stop(); focus.current = false; unsubscribe(); foreground.remove(); };
  }, [clearPending, contentKey]));
  // Do not read stale or newly unlicensed content after an asynchronous rights update.
  useEffect(() => { if (!permitted) stop(); }, [permitted, stop]);
  function run(action: () => void) {
    if (!focus.current || !permitted || AppState.currentState !== 'active') return;
    clearPending();
    // Allow a screen reader's activation announcement to finish before starting.
    if (readerEnabled) pending.current = setTimeout(() => { pending.current = null; if (focus.current && AppState.currentState === 'active') action(); }, 800);
    else action();
  }
  return { state, run, stop, pause: () => { clearPending(); controller.pause(); } };
}
export function useReadAloud(sourceId: string | undefined, textAvailable: boolean, textIsSample: boolean, contentKey: string, units: readonly SpeechUnit[]) {
  const { permitted, rightsLoading } = useReadAloudRights(sourceId, textAvailable, textIsSample, units.length);
  const settings = usePreferences();
  const rate = settings.readAloudRate ?? 1;
  const { state, run, stop, pause } = useSpeechLife(contentKey, permitted);
  const active = state.phase !== 'idle' && state.phase !== 'noVoice';
  return {
    isIos: Platform.OS === 'ios', permitted, textAvailable, rightsLoading, active, state, rate,
    speakingIndex: active ? state.index : undefined,
    count: units.length, unitLabel: units[state.index]?.label ?? '',
    start: (index = 0) => run(() => { void controller.start(units, rate, index); }),
    pause,
    resume: () => run(() => { void controller.resume(rate); }),
    stop, dismissNoVoice: stop, openVoiceSettings: () => { void openVoiceSettings(); },
    cycleRate: () => {
      const next: SpeechRate = speechRates[(speechRates.indexOf(rate) + 1) % speechRates.length];
      void settings.update({ readAloudRate: next });
      void controller.changeRate(next);
    },
  };
}
