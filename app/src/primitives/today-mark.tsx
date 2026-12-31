import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

export type TodayMarkProps = {
  day: string;
  variant?: 'today' | 'weekday' | 'day';
  label?: string;
};

export function TodayMark({ day, label, variant }: TodayMarkProps) {
  const theme = useTheme();
  if (variant === 'weekday' || variant === 'day') {
    const weekday = variant === 'weekday';
    const type = weekday ? theme.type.small : theme.type.timelineDay;
    const color = weekday ? theme.color.textQuiet : theme.color.text;
    return (
      <Text allowFontScaling={false} numberOfLines={1} style={[type, { color, textAlign: 'center' }]}>
        {day}
      </Text>
    );
  }
  const [width, height] = theme.size.todayShape;
  const [tabWidth, tabHeight] = theme.size.todayTab;
  const bodyHeight = height - tabHeight;

  return (
    <View
      accessible={Boolean(label)}
      accessibilityRole="text"
      accessibilityLabel={label}
      style={[styles.wrap, { width, height }]}
    >
      <View style={[styles.tabs, { width, paddingHorizontal: theme.space.s8 }]}>
        <View style={{ width: tabWidth, height: tabHeight, borderRadius: theme.radius.todayTab, backgroundColor: theme.color.red }} />
        <View style={{ width: tabWidth, height: tabHeight, borderRadius: theme.radius.todayTab, backgroundColor: theme.color.red }} />
      </View>
      <View
        style={[
          styles.body,
          {
            width,
            height: bodyHeight,
            borderRadius: theme.radius.todayBody,
            backgroundColor: theme.color.red,
          },
        ]}
      >
        <Text
          allowFontScaling={false}
          style={[theme.type.timelineDay, { color: theme.color.onRed, textAlign: 'center' }]}
        >
          {day}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  tabs: {
    position: 'absolute',
    top: 0,
    left: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 1,
  },
  body: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
