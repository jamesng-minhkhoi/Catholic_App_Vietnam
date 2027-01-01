import { StyleSheet, View } from 'react-native';
import { GuideSegment } from './parts/guide-segment';
import { useTheme } from '@/theme/use-theme';
import { AppText } from './app-text';
import { Icon } from './icon';
import { useLargeText } from './parts/use-large-text';

const SEGMENTS = 6;
const SEGMENT_DEGREES = 360 / SEGMENTS;
const GAP_DEGREES = 14;

export type GuideProgressProps = { current: number; label: string; valueLabel: string; done?: boolean };

export function GuideProgress({ current, label, valueLabel, done = false }: GuideProgressProps) {
  const theme = useTheme();
  const diameter = useLargeText() ? theme.size.feastPictureLarge : theme.size.textSizeStepper;
  const stroke = theme.size.progressBar;
  const circumference = Math.PI * (diameter - stroke);
  const length = circumference * (SEGMENT_DEGREES - GAP_DEGREES) / 360;
  const value = Math.max(0, Math.min(SEGMENTS, current));
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={label}
    accessibilityValue={{ min: 0, max: SEGMENTS, now: value, text: valueLabel }} style={{ width: diameter, height: diameter }}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={[styles.center, { width: diameter, height: diameter }]}>
      {Array.from({ length: SEGMENTS }, (_, index) => <GuideSegment key={index} index={index} current={value}
        diameter={diameter} stroke={stroke} circumference={circumference} length={length} />)}
      <View style={[styles.label, { left: stroke * 2, right: stroke * 2 }]}>{done ? <Icon name="check" size="icon" tone="textOnGlass" /> :
        <AppText type="body" tone="textOnGlass" fitNumber>{value}/{SEGMENTS}</AppText>}</View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  label: { ...StyleSheet.absoluteFill, justifyContent: 'center', alignItems: 'center' },
});
