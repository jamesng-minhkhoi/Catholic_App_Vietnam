import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClockColour } from '@/components/clock-colour';
import { color, type } from '@/theme';

/** Tabs that are designed but not part of this first working version. */
export function NotInTrial({ title }: { title: string }) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.page, { paddingTop: top + 15 }]}>
      <ClockColour on="white" />
      <Text accessibilityRole="header" style={[type.title, { color: color.text }]}>{title}</Text>
      <Text style={[type.body, { marginTop: 4, color: color.quiet }]}>Phần này chưa có trong bản thử.</Text>
    </View>
  );
}

const styles = StyleSheet.create({ page: { flex: 1, paddingHorizontal: 20, backgroundColor: color.page } });
