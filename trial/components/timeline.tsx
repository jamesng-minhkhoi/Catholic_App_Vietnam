import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TodayMark } from '@/components/today-mark';
import { parts, weekday, weekdayShort } from '@/data/dates';
import { color, type } from '@/theme';

/**
 * One day on the line. The line shows time only: never add ticks, a filled part or counts.
 * `joined` draws the line down to the next day. It stops at the end of a month.
 */
export function TimelineRow({ date, today, joined, children }: { date: string; today: boolean; joined: boolean; children: ReactNode }) {
  const { d, m } = parts(date);
  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View accessible accessibilityRole="header" accessibilityLabel={`${weekday(date)}, ${d} tháng ${m + 1}${today ? ', hôm nay' : ''}`} style={{ alignItems: 'center' }}>
          <Text allowFontScaling={false} style={[type.tiny, { color: color.quietOnBlack }]}>{weekdayShort(date)}</Text>
          {today ? <TodayMark day={d} /> : (
            <Text allowFontScaling={false} style={[type.body, { fontSize: 16, lineHeight: 22, color: '#FFFFFF' }]}>{d}</Text>
          )}
        </View>
        {joined && <View style={[styles.line, { marginTop: today ? 6 : 4 }]} />}
      </View>
      <View style={[styles.body, !joined && { paddingBottom: 18 }]}>{children}</View>
    </View>
  );
}

export function MonthBreak({ date }: { date: string }) {
  const { y, m } = parts(date);
  return <Text accessibilityRole="header" style={[type.label, styles.month]}>Tháng {m + 1}, {y}</Text>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  rail: { width: 30, alignItems: 'center' },
  line: { flex: 1, width: 1.5, minHeight: 8, marginBottom: 6, borderRadius: 1, backgroundColor: '#48484A' },
  body: { flex: 1, paddingBottom: 20 },
  month: { marginLeft: 40, marginBottom: 12, lineHeight: 20, color: color.quietOnBlack },
});
