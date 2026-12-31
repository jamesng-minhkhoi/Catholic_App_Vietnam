import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { useTheme } from '@/theme/use-theme';
import { useGuideFlow } from './parts/use-guide-flow';
import type { GuideStep } from './parts/guide-state';

export type GuideHighlightProps = { step: GuideStep; children: ReactNode; fill?: boolean };

export function GuideHighlight({ step, children, fill }: GuideHighlightProps) {
  const guide = useGuideFlow();
  const theme = useTheme();
  if (step === 0 || guide.step !== step) return <>{children}</>;
  return <View style={fill ? styles.fill : undefined}>
    {children}
    <Animated.View entering={FadeIn.duration(theme.motion.fastMs).reduceMotion(ReduceMotion.System)}
      pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.outer, { top: -theme.space.s4, right: -theme.space.s4, bottom: -theme.space.s4, left: -theme.space.s4, borderColor: theme.color.text, borderWidth: theme.size.iconStrokeLightGlyph, borderRadius: theme.radius.pill }]}>
      <View style={[styles.inner, { borderColor: theme.color.page, borderWidth: theme.size.iconStroke, borderRadius: theme.radius.pill }]} />
    </Animated.View>
  </View>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  outer: { position: 'absolute' },
  inner: { ...StyleSheet.absoluteFill },
});
