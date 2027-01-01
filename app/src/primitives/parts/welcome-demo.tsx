import { useContext, useEffect, useState, type ReactNode } from 'react';
import Animated, { useSharedValue, useAnimatedStyle, withDelay } from 'react-native-reanimated';
import { motion, tokenTiming, useReducedMotionSafe } from '@/theme/motion';
import { useTheme } from '@/theme/use-theme';
import { TextScaleContext } from './text-scale-context';

export function useDemo() {
  const reduced = useReducedMotionSafe();
  const [manual, resize] = useState<boolean>();
  const [shown, show] = useState(reduced);
  const [pressed, press] = useState(false);
  useEffect(() => {
    if (reduced || manual !== undefined) return;
    const start = setTimeout(() => {
      show(true);
      press(true);
    }, motion.havenDelayMs);
    const end = setTimeout(() => press(false), motion.havenDelayMs + motion.fast);
    return () => {
      clearTimeout(start);
      clearTimeout(end);
    };
  }, [manual, reduced]);
  return { shown: manual ?? (reduced || shown), pressed: manual === undefined && pressed, resize };
}

type Content = { children: ReactNode };
export function Reveal({ shown, row, children }: Content & { shown: boolean; row?: number }) {
  const { space } = useTheme();
  const reduced = useReducedMotionSafe();
  const progress = useSharedValue(shown ? 1 : 0);
  useEffect(() => {
    if (shown && !reduced) progress.set(withDelay(row ? motion.quick : 0, tokenTiming(1, 'slow')));
  }, [shown, reduced, progress, row]);
  const distance = space.s8;
  const reveal = useAnimatedStyle(() => ({
    opacity: progress.get(), transform: [{ translateY: distance * (1 - progress.get()) }],
  }));
  return <Animated.View style={[row !== undefined && { marginHorizontal: space.s2 }, !reduced && reveal]}>{children}</Animated.View>;
}

export function PreviewReading({ large, text }: { large: boolean; text: string }) {
  const { type, color } = useTheme();
  const reduced = useReducedMotionSafe();
  const normal = type.havenReading;
  const enlarged = type.havenLarge;
  const progress = useSharedValue(large ? 1 : 0);
  useEffect(() => {
    progress.set(tokenTiming(large ? 1 : 0, 'fast'));
  }, [large, progress]);
  const reflow = useAnimatedStyle(() => ({
    fontSize: normal.fontSize + (enlarged.fontSize - normal.fontSize) * progress.get(),
    lineHeight: normal.lineHeight + (enlarged.lineHeight - normal.lineHeight) * progress.get(),
  }));
  return (
    <Animated.Text allowFontScaling {...useContext(TextScaleContext)} style={[large ? enlarged : normal, { color: color.text }, !reduced && reflow]}>
      {text}
    </Animated.Text>
  );
}
