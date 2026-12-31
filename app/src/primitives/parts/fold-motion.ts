import { useCallback, useEffect, useState } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { runOnJS, cancelAnimation, useSharedValue, withTiming } from 'react-native-reanimated';

import { haptic } from '@/services/haptics';
import { durations, timingConfig, useReducedMotionSafe } from '@/theme/motion';
import { tokens } from '@/theme/tokens.generated';

const speed = tokens.motion.foldVelocityPtPerSec;
const resize = timingConfig('resize');

export function foldTarget(folded: boolean, progress: number, velocity: number, success: boolean) {
  'worklet';
  if (!success) return folded;
  if (Math.abs(velocity) > speed) return velocity < 0;
  if (progress === 0.5) return folded;
  return progress > 0.5;
}

export function settleFold(folded: boolean, reduced: boolean, done?: (finished?: boolean) => void) {
  'worklet';
  const end = Number(folded);
  if (!reduced) return withTiming(end, resize, done);

  return end;
}

function position(start: number, dy: number, travel: number) {
  'worklet';
  const raw = start - dy / travel;
  const edge = Math.min(1, Math.max(0, raw));
  const excess = raw - edge;
  return edge + excess / (1 + Math.abs(excess));
}

export function useFoldMotion(folded: boolean, travel: number, toggle?: () => void) {
  const reduced = useReducedMotionSafe();
  const progress = useSharedValue(Number(folded));
  const start = useSharedValue(0);
  const [locked, setLocked] = useState(folded);
  const destination = useSharedValue(folded);

  const complete = useCallback((next: boolean) => {
    setLocked(next);
    void haptic('tap');
  }, []);

  const settled = useCallback((finished?: boolean) => {
    'worklet';
    if (finished) runOnJS(complete)(progress.get() === 1);
  }, [complete, progress]);

  useEffect(() => {
    if (destination.get() === folded) return;
    if (reduced) void haptic('tap');
    destination.set(folded);
    progress.set(settleFold(folded, reduced, settled));
  }, [destination, folded, progress, reduced, settled]);

  // A finger that drags also ends as a press on whatever is under it. Those presses are ignored.
  const dragged = useSharedValue(false);

  function drag() {
    dragged.set(true);
    if (!reduced) setLocked(true);
  }

  function guard(action: () => void) {
    if (!dragged.get()) action();
  }

  function finish(next: boolean) {
    setTimeout(() => { dragged.set(false); }, durations.release);
    if (reduced) complete(next);
    if (next !== folded) toggle?.();
  }

  const gesture = Gesture.Pan().enabled(Boolean(toggle))
    .onStart(() => {
      cancelAnimation(progress);
      start.set(progress.get());
      runOnJS(drag)();
    })
    .onUpdate(({ translationY }) => {
      if (travel > 0 && !reduced) progress.set(position(start.get(), translationY, travel));
    })
    .onEnd(({ translationY, velocityY }, success) => {
      const current = travel > 0 ? position(start.get(), translationY, travel) : Number(folded);
      const next = foldTarget(folded, current, velocityY, success && travel > 0);
      destination.set(next);
      progress.set(settleFold(next, reduced, settled));
      runOnJS(finish)(next);
    });
  return { gesture, guard, progress, locked: !reduced && locked };
}
