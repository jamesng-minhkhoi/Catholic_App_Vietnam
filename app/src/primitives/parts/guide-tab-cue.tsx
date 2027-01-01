import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useTheme } from '@/theme/use-theme';
import { Icon } from '../icon';
import { useLargeText } from './use-large-text';
import type { GuideStep } from '@/services/guide-state';

// Guide panel points toward the corresponding slot of the five-item phone tab bar.
// Larger layouts use the explicit instruction rather than a guessed native tab position.
function cueAllowed(step: GuideStep, width: number, height: number, large: boolean) {
  return Platform.OS === 'ios' && (step === 5 || step === 6) && !large && width <= 500 && width <= height;
}
export function GuideTabCue({ step }: { step: GuideStep }) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const large = useLargeText();
  if (!cueAllowed(step, width, height, large)) return null;
  const slot = step === 5 ? 1.5 : 3.5;
  const panelWidth = width - theme.space.s8 * 2;
  const barWidth = width - theme.size.tabBarInset * 2;
  const left = theme.size.tabBarInset - theme.space.s8 + barWidth * slot / 5 - theme.size.iconChevron / 2;
  if (left < 0 || left + theme.size.iconChevron > panelWidth) return null;
  return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants"
    style={[styles.cue, { left, bottom: -theme.space.s12 }]}>
    <Icon name="chevron-right" size="iconChevron" down tone={step === 6 ? 'onPhoto' : 'text'} />
  </View>;
}
const styles = StyleSheet.create({ cue: { position: 'absolute' } });
