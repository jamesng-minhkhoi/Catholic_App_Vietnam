import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Press } from '@/components/press';
import { color, shadow, type } from '@/theme';

function Fill({ colors, radius }: { colors: [string, string]; radius: number }) {
  return <LinearGradient colors={colors} style={[StyleSheet.absoluteFill, { borderRadius: radius }]} />;
}

export function MainButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} style={styles.main}>
      <Fill colors={['#DA3219', '#CC2B14']} radius={25} />
      <View style={[StyleSheet.absoluteFill, { borderRadius: 25, boxShadow: shadow.main }]} />
      <Text style={[type.button, { color: '#FFFFFF' }]} maxFontSizeMultiplier={1.6}>{label}</Text>
    </Press>
  );
}

type RoundProps = { label: string; onPress: () => void; children: ReactNode; onBlack?: boolean; selected?: boolean };

export function RoundButton({ label, onPress, children, onBlack = false, selected }: RoundProps) {
  return (
    <Press
      to={0.95}
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={[styles.round, { boxShadow: onBlack ? shadow.roundOnBlack : shadow.raised }]}>
      <Fill colors={onBlack ? ['#3A3A3D', '#29292B'] : ['#FFFFFF', '#F5F5F6']} radius={22} />
      {children}
    </Press>
  );
}

type ChipProps = { label: string; selected: boolean; onPress: () => void; onBlack?: boolean };

export function Chip({ label, selected, onPress, onBlack = false }: ChipProps) {
  const fill: [string, string] = onBlack
    ? selected ? ['#4A4A4E', '#4A4A4E'] : ['#3A3A3D', '#29292B']
    : selected ? ['#DCDCDF', '#E9E9EB'] : ['#FFFFFF', '#F5F5F6'];
  return (
    <Press
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, { boxShadow: onBlack ? shadow.roundOnBlack : selected ? 'none' : shadow.raised }]}>
      <Fill colors={fill} radius={22} />
      {selected && !onBlack && <View style={[StyleSheet.absoluteFill, { borderRadius: 22, boxShadow: shadow.chosen }]} />}
      <Text style={[type.body, { fontSize: 16, color: onBlack ? '#FFFFFF' : color.text }]} maxFontSizeMultiplier={1.4}>{label}</Text>
    </Press>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, minHeight: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
});
