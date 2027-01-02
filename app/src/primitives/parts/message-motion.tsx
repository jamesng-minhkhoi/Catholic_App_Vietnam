import { useEffect, useRef, useState, type ReactNode } from 'react';
import Animated, {
  cancelAnimation, ReduceMotion, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming,
} from 'react-native-reanimated';

import { motion, timingConfig, useReducedMotionSafe } from '@/theme/motion';

type Props = { children: ReactNode; onDismiss?: () => void };

export function MessageMotion({ children, onDismiss }: Props) {
  const reduced = useReducedMotionSafe();
  const progress = useSharedValue(0);
  const [gone, setGone] = useState(false);
  const callback = useRef(onDismiss);
  useEffect(() => { callback.current = onDismiss; }, [onDismiss]);

  useEffect(() => {
    let mounted = true;
    function dismiss() {
      if (!mounted) return;
      setGone(true);
      callback.current?.();
    }
    if (reduced) {
      progress.set(1);
      const timeout = setTimeout(dismiss, motion.messageMs);
      return () => { mounted = false; clearTimeout(timeout); };
    }
    // Keep the hold duration even if the system toggles after this animation starts.
    const never = ReduceMotion.Never;
    const enter = withTiming(1, { ...timingConfig(motion.toastInMs), reduceMotion: never });
    const leave = withTiming(0, { ...timingConfig(motion.toastOutMs), reduceMotion: never }, finished => {
      if (finished) runOnJS(dismiss)();
    });
    progress.set(withSequence(never, enter, withDelay(motion.messageMs, leave, never)));
    return () => {
      mounted = false;
      cancelAnimation(progress);
    };
  }, [progress, reduced]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: reduced ? 0 : (1 - progress.get()) * motion.toastRisePx }],
  }));
  return gone ? null : <Animated.View style={style}>{children}</Animated.View>;
}
