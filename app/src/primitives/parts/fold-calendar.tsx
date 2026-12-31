import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { tokens } from '@/theme/tokens.generated';
import { useTheme } from '@/theme/use-theme';

import { dayHeight } from './day-height';
import { useLargeText } from './use-large-text';
import { useFoldMotion } from './fold-motion';

/** Runs the action unless the press was really the end of a drag. */
export type DragGuard = (action: () => void) => void;

type FoldCalendarProps = {
  children: ReactNode;
  weeks: (guard: DragGuard) => ReactNode[];
  kept: number;
  folded?: boolean;
  toggle?: () => void;
  handle?: (guard: DragGuard) => ReactNode;
  count: number;
};

const styles = StyleSheet.create({
  root: { flexGrow: 0 },
  clip: { overflow: 'hidden' },
  rows: { flexShrink: 0 },
});

export function FoldCalendar({ children, weeks, count, kept, folded = false, toggle, handle }: FoldCalendarProps) {
  const { space } = useTheme();
  const large = useLargeText();
  const height = count ? dayHeight(large) : 0;
  const rowGap = handle ? 0 : space.s4;
  const stride = height + rowGap;
  const travel = Math.max(0, count - 1) * stride;
  const { gesture, guard, progress, locked } = useFoldMotion(folded, travel, toggle);
  const clip = useAnimatedStyle(() => ({
    height: height + travel * (1 - Math.min(1, progress.get())),
  }));
  const shift = useAnimatedStyle(() => ({
    transform: [{ translateY: -Math.max(0, kept) * stride * Math.max(0, Math.min(progress.get(), 1)) }],
  }));
  const resistance = useAnimatedStyle(() => ({
    transform: [{ translateY: -height * Math.max(0, progress.get() - 1) }],
  }));

  const calendar = (
    <View collapsable={false}>
      {children}
      <Animated.View style={[styles.clip, { marginTop: space.s4 }, clip]}>
        <Animated.View style={[styles.rows, { gap: rowGap }, shift]}>
          {weeks(guard).map((week, index) => {
            const hidden = index !== kept && (folded || locked);
            return (
              <View key={index === kept ? `kept-${index}` : index} pointerEvents={hidden ? 'none' : 'auto'}
                accessibilityElementsHidden={hidden}
                importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
                style={{ height }}>
                {week}
              </View>
            );
          })}
        </Animated.View>
      </Animated.View>
      {handle && (
        <View>
          <View pointerEvents="none" style={{ position: 'absolute', bottom: 0, left: -space.s16, right: -space.s16,
            height: tokens.gap.row, backgroundColor: tokens.color.page.dark }} />
          <Animated.View style={resistance}>{handle(guard)}</Animated.View>
        </View>
      )}
    </View>
  );
  if (!toggle) return calendar;
  return (
    <GestureHandlerRootView style={styles.root}>
      <GestureDetector gesture={gesture}>{calendar}</GestureDetector>
    </GestureHandlerRootView>
  );
}
