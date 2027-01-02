import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { useTheme } from '@/theme/use-theme';

/** Swipe navigation snaps between existing pages; never requires the gesture,
 * never animates private content and leaves vertical reading scroll available. */
export function SwipePage({ children, previous, next }: { children: ReactNode; previous?: () => void; next?: () => void }) {
  const { size } = useTheme(); const threshold = size.touchMin;
  const gesture = Gesture.Pan().enabled(Boolean(previous || next))
    .activeOffsetX([-threshold,threshold]).failOffsetY([-threshold/2,threshold/2])
    .onEnd(({ translationX }, successful) => {
      if (!successful) return;
      if (translationX >= threshold && previous) runOnJS(previous)();
      if (translationX <= -threshold && next) runOnJS(next)();
    });
  return <GestureHandlerRootView style={styles.root}><GestureDetector gesture={gesture}><View collapsable={false}>{children}</View></GestureDetector></GestureHandlerRootView>;
}

const styles = StyleSheet.create({ root: { flexGrow: 0, flexShrink: 0 } });
