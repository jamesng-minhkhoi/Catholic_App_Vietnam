import { useContext } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { ThemeScope, useTheme, type Theme } from '@/theme/use-theme';
import { GuidePanel } from './guide-panel';
import { GuideTabCue } from './parts/guide-tab-cue';
import { useGuideFlow } from './parts/use-guide-flow';
import { useLargeText } from './parts/use-large-text';
import { GUIDE_ACTIONS, type GuideAction, type GuideStep } from '@/services/guide-state';

export { useGuideFlow, useGuideArrival, useGuideTabFocus } from './parts/use-guide-flow';

type GuideScene = 'today' | 'reading' | 'text-settings' | 'calendar' | 'churches';
type GuideCopy = { title: string; action: string; location?: string };
type GuideWords = Record<GuideAction | 'done' | 'largerMax' | 'readLarge' | 'doneLarge', GuideCopy> & { progress: string; step: (n: number) => string; close: string };
export type GuideCoachProps = { scene: GuideScene; words: GuideWords; doneLabel: string; fontAtMax?: boolean };

const sceneFor: Record<Exclude<GuideStep, 0>, GuideScene> = { 1: 'today', 2: 'reading', 3: 'text-settings', 4: 'reading', 5: 'today', 6: 'calendar', 7: 'churches' };

function copyFor(step: Exclude<GuideStep, 0>, words: GuideWords, atMax: boolean | undefined, large: boolean) {
  if (step === 7) return large ? words.doneLarge : words.done;
  if (step === 1 && large) return words.readLarge;
  if (step === 3 && atMax) return words.largerMax;
  return words[GUIDE_ACTIONS[step - 1]];
}

function placementFor(scene: GuideScene, step: GuideStep, large: boolean, theme: Theme, top = 0, bottomInset = 0) {
  if (large && step === 1) return { top: top + theme.space.s8 };
  const bottom = scene !== 'reading' ? theme.size.tabBar + theme.size.tabBarInset + theme.space.s8 : bottomInset + theme.space.s8;
  return { bottom };
}

export function GuideCoach({ scene, words, doneLabel, fontAtMax }: GuideCoachProps) {
  const guide = useGuideFlow();
  const theme = useTheme();
  const insets = useContext(SafeAreaInsetsContext);
  const { height } = useWindowDimensions();
  const large = useLargeText();
  if (guide.step === 0 || sceneFor[guide.step] !== scene) return null;
  const done = guide.step === 7;
  const copy = copyFor(guide.step, words, fontAtMax, large);
  const rawPanel = <GuidePanel current={Math.min(6, guide.step)} headline={copy.title} action={copy.action} location={copy.location}
    progressLabel={words.progress} valueLabel={words.step(Math.min(6, guide.step))} closeLabel={words.close}
    doneLabel={doneLabel} onClose={guide.dismiss} done={done} embedded={scene === 'text-settings'} maxHeight={large ? height * 0.36 : undefined} />;
  const panel = scene === 'calendar' ? <ThemeScope mode="dark">{rawPanel}</ThemeScope> : rawPanel;
  if (scene === 'text-settings') return panel;
  const placement = placementFor(scene, guide.step, large, theme, insets?.top, insets?.bottom);
  return <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dim, { backgroundColor: theme.color.vestmentBlack }]} />
    <Animated.View entering={FadeIn.duration(theme.motion.fastMs).reduceMotion(ReduceMotion.System)}
      style={[styles.panel, { left: theme.space.s8, right: theme.space.s8, ...placement }]}>
      {panel}
      <GuideTabCue step={guide.step} />
    </Animated.View>
  </View>;
}

const styles = StyleSheet.create({
  dim: { opacity: 0.1 },
  panel: { position: 'absolute' },
});
