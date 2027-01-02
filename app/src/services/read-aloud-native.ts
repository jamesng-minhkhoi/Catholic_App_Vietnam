import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

type SpeechAPI = typeof import('expo-speech');
let speech: SpeechAPI | undefined;

type Safety = {
  offlineVoiceIdentifiers(): Promise<string[]>;
  openVoiceSettings(): Promise<boolean>;
  startMonitoring(): Promise<boolean>;
  stopMonitoring(): Promise<void>;
  addListener(event: 'onInterrupted', listener: (data: { reason?: string }) => void): { remove(): void };
};

function bridge(): Safety | null {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return null;
  try { return requireOptionalNativeModule<Safety>('ReadAloudSafety'); } catch { return null; }
}

/** Fail closed: never pass text to a voice that requires a network connection. */
export async function findLocalVietnameseVoice() {
  const safety = bridge();
  if (!safety) return null;
  try {
    speech = await import('expo-speech');
    const [local, installed] = await Promise.all([safety.offlineVoiceIdentifiers(), speech.getAvailableVoicesAsync()]);
    return installed.find(voice => /^vi(?:[-_]|$)/i.test(voice.language) && local.includes(voice.identifier))?.identifier ?? null;
  } catch { return null; }
}

let subscription: { remove(): void } | undefined;
export async function watchSpeechSafety(onInterrupted: (reason?: string) => void) {
  const safety = bridge();
  if (!safety) return false;
  subscription?.remove();
  subscription = safety.addListener('onInterrupted', event => onInterrupted(event.reason));
  try {
    if (await safety.startMonitoring()) return true;
  } catch { /* No offline safety evidence, no speech. */ }
  subscription?.remove();
  subscription = undefined;
  return false;
}

export async function stopSpeechSafety() {
  subscription?.remove();
  subscription = undefined;
  try { await bridge()?.stopMonitoring(); } catch { /* Already stopped. */ }
}

export function speakLocal(text: string, voice: string, rate: number, onDone: () => void, onError: () => void) {
  // A paragraph/verse is one utterance. No recorded, cached, or remote audio.
  if (!speech || !text.trim() || text.length > speech.maxSpeechInputLength) { onError(); return; }
  speech.speak(text, { voice, language: 'vi-VN', rate, onDone, onError, onStopped: onError });
}

export async function stopLocalSpeech() {
  try { await speech?.stop(); } catch { /* Native engine unavailable. */ }
  await stopSpeechSafety();
}

export async function openVoiceSettings() {
  try { return await bridge()?.openVoiceSettings() === true; } catch { return false; }
}
