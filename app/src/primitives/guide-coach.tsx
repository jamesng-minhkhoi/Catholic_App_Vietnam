import { useContext } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { useTheme } from '@/theme/use-theme';
import { GuidePanel } from './guide-panel';
import { useGuideFlow } from './parts/use-guide-flow';
import { useLargeText } from './parts/use-large-text';
import { GUIDE_ACTIONS, type GuideAction, type GuideStep } from './parts/guide-state';

export type GuideScene = 'today' | 'reading' | 'text-settings' | 'calendar' | 'churches';
type GuideCopy = { title: string; action: string; location?: string };
type GuideWords = Record<GuideAction | 'done', GuideCopy> & { progress: string; step: (n: number) => string; close: string };
export type GuideCoachProps = { scene: GuideScene; words: GuideWords; doneLabel: string };

const sceneFor: Record<Exclude<GuideStep, 0>, GuideScene> = { 1: 'today', 2: 'reading', 3: 'text-settings', 4: 'reading', 5: 'today', 6: 'calendar', 7: 'churches' };

export function GuideCoach({ scene, words, doneLabel }: GuideCoachProps) {
  const guide = useGuideFlow();
  const theme = useTheme();
  const insets = useContext(SafeAreaInsetsContext);
  const { height } = useWindowDimensions();
  const large = useLargeText();
  if (guide.step === 0 || sceneFor[guide.step] !== scene) return null;
  const done = guide.step === 7;
  const copy = done ? words.done : words[GUIDE_ACTIONS[guide.step - 1]];
  const panel = <GuidePanel current={Math.min(6, guide.step)} headline={copy.title} action={copy.action} location={copy.location}
    progressLabel={words.progress} valueLabel={words.step(Math.min(6, guide.step))} closeLabel={words.close}
    doneLabel={doneLabel} onClose={guide.dismiss} done={done} embedded={scene === 'text-settings'} />;
  if (scene === 'text-settings') return panel;
  const tabbed = scene !== 'reading';
  const bottom = tabbed ? theme.size.tabBar + theme.size.tabBarInset + theme.space.s8 : (insets?.bottom ?? 0) + theme.space.s8;
  return <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dim, { backgroundColor: theme.color.vestmentBlack }]} />
    <Animated.View entering={FadeIn.duration(theme.motion.fastMs).reduceMotion(ReduceMotion.System)}
      style={[styles.panel, { left: theme.space.s8, right: theme.space.s8, bottom, maxHeight: height * (large ? 0.44 : 0.36) }]}>
      {large ? <ScrollView bounces={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: theme.space.s4 }}>{panel}</ScrollView> : panel}
    </Animated.View>
  </View>;
}

const styles = StyleSheet.create({
  dim: { opacity: 0.1 },
  panel: { position: 'absolute' },
});
