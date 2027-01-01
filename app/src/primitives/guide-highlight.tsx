import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { useTheme } from '@/theme/use-theme';
import { useGuideFlow } from './parts/use-guide-flow';
import type { GuideStep } from '@/services/guide-state';

export type GuideHighlightProps = { step: GuideStep; children: ReactNode; fill?: boolean };

export function GuideHighlight({ step, children, fill }: GuideHighlightProps) {
  const guide = useGuideFlow();
  const theme = useTheme();
  if (step === 0 || guide.step !== step) return <>{children}</>;
  // A segmented control touches the clipped ScrollView edge; keep its ring inside.
  const inset = fill ? theme.space.s4 : -theme.space.s4;
  return <View style={fill ? styles.fill : undefined}>
    {children}
    <Animated.View entering={FadeIn.duration(theme.motion.fastMs).reduceMotion(ReduceMotion.System)}
      pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.outer, { top: inset, right: inset, bottom: inset, left: inset, borderColor: theme.color.text, borderWidth: theme.size.iconStrokeLightGlyph, borderRadius: theme.radius.pill }]}>
      <View style={[styles.inner, { borderColor: theme.color.page, borderWidth: theme.size.iconStroke, borderRadius: theme.radius.pill }]} />
    </Animated.View>
  </View>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  outer: { position: 'absolute' },
  inner: { ...StyleSheet.absoluteFill },
});

export type { GuideStep } from '@/services/guide-state';
