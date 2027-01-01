import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { guideRouteMatches, isWrongGuideTab, type GuideAction } from '@/services/guide-state';
import { dispatchGuide, getGuideStep, subscribeGuide } from '@/services/guide-context';

export function useGuideFlow() {
  const step = useSyncExternalStore(subscribeGuide, getGuideStep, getGuideStep);
  return useMemo(() => ({ step,
    start: () => dispatchGuide({ type: 'start' }),
    dismiss: () => dispatchGuide({ type: 'dismiss' }),
    complete: (action: GuideAction) => dispatchGuide({ type: 'complete', action }),
  }), [step]);
}

export function useGuideArrival(action: GuideAction, focused: boolean) {
  const flow = useGuideFlow();
  useEffect(() => {
    if (!focused || flow.step === 0) return;
    const pathname = action === 'calendar' ? '/calendar' : '/churches';
    if (isWrongGuideTab(flow.step, pathname)) { flow.dismiss(); return; }
    if (flow.step !== 7) flow.complete(action);
  }, [action, flow, focused]);
}

// Allow the native stack transition to settle, then drop abandoned tutorials.
export function useGuideRouteGuard(pathname: string) {
  const flow = useGuideFlow();
  useEffect(() => {
    if (guideRouteMatches(flow.step, pathname)) return;
    if (isWrongGuideTab(flow.step, pathname)) { flow.dismiss(); return; }
    const timer = setTimeout(flow.dismiss, 900);
    return () => clearTimeout(timer);
  }, [flow, pathname]);
}

// Native tab focus is the authoritative signal, even if root pathname lags.
export function useGuideTabFocus(pathname: string, focused: boolean) {
  const flow = useGuideFlow();
  useEffect(() => {
    if (focused && isWrongGuideTab(flow.step, pathname)) flow.dismiss();
  }, [flow, focused, pathname]);
}
