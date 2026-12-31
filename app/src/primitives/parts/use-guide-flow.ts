import { useEffect, useMemo, useSyncExternalStore } from 'react';
import type { GuideAction } from './guide-state';
import { dispatchGuide, getGuideStep, subscribeGuide } from './guide-context';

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
  useEffect(() => { if (focused && flow.step !== 0 && flow.step !== 7) flow.complete(action); }, [action, flow, focused]);
}
