import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

type SpeechAPI = typeof import('expo-speech');
let speech: SpeechAPI | undefined;

type Safety = {
  offlineVoiceIdentifiers(): Promise<string[]>;
  openVoiceSettings(): Promise<boolean>;
  speakOffline(text: string, voice: string, rate: number): Promise<boolean>;
  stopOfflineSpeech(): Promise<void>;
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

// Cap native utterances without splitting a Unicode surrogate pair. Keep progress
// at the original verse/paragraph until all of its chunks have actually finished.
export function speechChunks(text: string) {
  const result: string[] = [];
  let remaining = text.trim();
  while (remaining.length > 1800) {
    const space = remaining.lastIndexOf(' ', 1800);
    let cut = space > 900 ? space : 1800;
    const code = remaining.charCodeAt(cut);
    if (code >= 0xdc00 && code <= 0xdfff) cut--;
    result.push(remaining.slice(0, cut).trim());
    remaining = remaining.slice(cut).trimStart();
  }
  if (remaining) result.push(remaining);
  return result;
}
let speechGeneration = 0;
async function speakVerifiedNative(text: string, voice: string, rate: number, onDone: () => void, onError: () => void) {
  const safety = bridge();
  const token = ++speechGeneration;
  try {
    if (!safety) { onError(); return; }
    for (const chunk of speechChunks(text)) {
      if (token !== speechGeneration) return;
      if (!await safety.speakOffline(chunk, voice, rate)) {
        // Native interruption events can arrive on a separate JS queue.
        // Allow the matching interruption to invalidate the request before reporting a failure.
        setTimeout(() => { if (token === speechGeneration) onError(); }, 50);
        return;
      }
    }
    if (token === speechGeneration) onDone();
  } catch { if (token === speechGeneration) onError(); }
}
export function speakLocal(text: string, voice: string, rate: number, onDone: () => void, onError: () => void) {
  if (!text.trim()) { onError(); return; }
  // The native bridge validates voice and completion on the same engine.
  // ExpoSpeech is used only to enumerate voice metadata; never fall back to a default voice.
  void speakVerifiedNative(text, voice, rate, onDone, onError);
}

export async function stopLocalSpeech() {
  ++speechGeneration;
  try { await bridge()?.stopOfflineSpeech(); } catch { /* Engine unavailable. */ }
  await stopSpeechSafety();
}

export async function openVoiceSettings() {
  try { return await bridge()?.openVoiceSettings() === true; } catch { return false; }
}
