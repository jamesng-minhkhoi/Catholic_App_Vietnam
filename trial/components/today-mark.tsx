import { StyleSheet, Text, View } from 'react-native';

import { color, type } from '@/theme';

/** Today on the timeline: a calendar shape in one solid red. The weekday stays outside, above it. */
export function TodayMark({ day }: { day: number }) {
  return (
    <View style={styles.box}>
      <View style={[styles.tab, { left: 7 }]} />
      <View style={[styles.tab, { right: 7 }]} />
      <View style={styles.body}>
        <Text allowFontScaling={false} style={[type.body, { fontSize: 16, lineHeight: 22, color: '#FFFFFF' }]}>{day}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 30, height: 30, paddingTop: 3 },
  tab: { position: 'absolute', top: 0, width: 3, height: 7, borderRadius: 1.5, backgroundColor: color.red },
  body: { flex: 1, borderRadius: 8, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', backgroundColor: color.red },
});
