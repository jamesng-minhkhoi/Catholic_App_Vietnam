import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

type FocusHost = Parameters<typeof AccessibilityInfo.sendAccessibilityEvent>[0];

/** Only requested for explicit UI transitions; never steal the focus on normal rerenders. */
export function useAccessibilityFocus(requested = false) {
  const ref = useRef<FocusHost | null>(null);
  useEffect(() => {
    if (!requested) return;
    const frame = requestAnimationFrame(() => {
      if (ref.current) AccessibilityInfo.sendAccessibilityEvent(ref.current, 'focus');
    });
    return () => cancelAnimationFrame(frame);
  }, [requested]);
  return ref;
}

/** Android uses a live region; iOS needs a native announcement. Leave input focus in place. */
export function useAnnounceText(message?: string) {
  useEffect(() => {
    if (!message || Platform.OS !== 'ios') return;
    let active = true;
    void Promise.resolve().then(() => AccessibilityInfo.isScreenReaderEnabled()).then(enabled => {
      if (enabled === true && active) AccessibilityInfo.announceForAccessibility(message);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [message]);
}
