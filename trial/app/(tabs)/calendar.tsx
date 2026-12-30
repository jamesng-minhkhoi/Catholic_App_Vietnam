import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { RoundButton } from '@/components/buttons';
import { ClockColour } from '@/components/clock-colour';
import { Icon } from '@/components/icon';
import { MonthBreak, TimelineRow } from '@/components/timeline';
import { iso, monthWeeks, parts, weekday } from '@/data/dates';
import { days, greatDays, TODAY, type Day } from '@/data/sample';
import { color, motion, type } from '@/theme';

const ROW = 46;
const photos = { nativity: require('@assets/photos/thumb-nativity.jpg'), mary: require('@assets/photos/feast-mary.jpg'), epiphany: require('@assets/photos/feast-epiphany.jpg') };

export default function Calendar() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  // A new date from Hôm nay starts the screen again on that day.
  return <CalendarBody key={date ?? TODAY} start={date ?? TODAY} />;
}

function CalendarBody({ start }: { start: string }) {
  const { top } = useSafeAreaInsets();
  const [chosen, setChosen] = useState(start);
  const [month, setMonth] = useState(() => ({ y: parts(start).y, m: parts(start).m }));
  const [folded, setFolded] = useState(false);
  const list = useRef<ScrollViewInstance>(null);
  const reduced = useReducedMotion();

  const weeks = useMemo(() => monthWeeks(month.y, month.m), [month]);
  const chosenWeek = Math.max(0, weeks.findIndex((w) => w.some((c) => c.inMonth && c.date === chosen)));
  const full = weeks.length * ROW;
  const travel = full - ROW;

  // 0 is the whole month, 1 is one week.
  const fold = useSharedValue(0);
  const from = useSharedValue(0);

  const settled = (next: boolean) => {
    setFolded(next);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };
  const toggle = () => {
    const next = !folded;
    fold.set(withTiming(next ? 1 : 0, { duration: reduced ? 0 : motion.resize, easing: motion.curve }));
    settled(next);
  };

  const drag = Gesture.Pan()
    .activeOffsetY([-8, 8])
    .failOffsetX([-24, 24])
    .onStart(() => from.set(fold.value))
    .onUpdate((e) => {
      const raw = from.value - e.translationY / travel;
      // Past either end it resists.
      fold.set(raw < 0 ? raw * 0.15 : raw > 1 ? 1 + (raw - 1) * 0.15 : raw);
    })
    .onEnd((e) => {
      const next = e.velocityY < -500 ? 1 : e.velocityY > 500 ? 0 : fold.value > 0.5 ? 1 : 0;
      fold.set(withTiming(next, { duration: reduced ? 0 : motion.resize, easing: motion.curve }));
      scheduleOnRN(settled, next === 1);
    });

  const clip = useAnimatedStyle(() => ({ height: full - travel * fold.value }));
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: -chosenWeek * ROW * Math.min(1, Math.max(0, fold.value)) }] }));
  const spill = useAnimatedStyle(() => ({ opacity: fold.value }));

  const step = (by: number) => {
    const { y, m } = parts(iso(month.y, month.m + by, 1));
    setMonth({ y, m });
    setChosen(y === parts(TODAY).y && m === parts(TODAY).m ? TODAY : iso(y, m, 1));
    list.current?.scrollTo({ y: 0, animated: false });
  };
  const pick = (next: string) => {
    setChosen(next);
    setMonth({ y: parts(next).y, m: parts(next).m });
    list.current?.scrollTo({ y: 0, animated: !reduced });
  };

  const own = days.find((d) => d.date === chosen);
  const later = days.filter((d) => d.date > chosen);
  const line: Day[] = [own ?? { date: chosen, name: '', detail: 'Bản thử chưa có dữ liệu cho ngày này.' }, ...later];

  return (
    <View style={{ flex: 1, backgroundColor: color.black }}>
      <ClockColour on="white" darkBars />
      <GestureDetector gesture={drag}>
        <View style={{ backgroundColor: color.page, paddingTop: top + 15 }}>
          <View style={styles.head}>
            <Text accessibilityRole="header" style={[type.title, { color: color.text }]} maxFontSizeMultiplier={1.2}>
              Tháng {month.m + 1} <Text style={{ color: color.largeGrey }}>{month.y}</Text>
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <RoundButton label="Tháng trước" onPress={() => step(-1)}><Icon name="left" size={20} color={color.text} /></RoundButton>
              <RoundButton label="Tháng sau" onPress={() => step(1)}><Icon name="right" size={20} color={color.text} /></RoundButton>
            </View>
          </View>
          <View style={styles.names}>
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((n) => (
              <Text key={n} style={[type.tiny, styles.cellText, { color: color.quiet }]} maxFontSizeMultiplier={1.2}>{n}</Text>
            ))}
          </View>
          <Animated.View style={[{ marginTop: 4, marginHorizontal: 16, overflow: 'hidden' }, clip]}>
            <Animated.View style={slide}>
              {weeks.map((week, row) => (
                <View
                  key={week[0].date}
                  style={{ flexDirection: 'row', height: ROW }}
                  accessibilityElementsHidden={folded && row !== chosenWeek}
                  importantForAccessibility={folded && row !== chosenWeek ? 'no-hide-descendants' : 'auto'}>
                  {week.map((cell) => cell.inMonth ? (
                    <DayCell key={cell.date} date={cell.date} chosen={cell.date === chosen} onPress={pick} />
                  ) : (
                    // Days of the month next door appear only when one week is shown.
                    <Animated.View key={cell.date} style={[{ flex: 1 }, spill]} pointerEvents={folded ? 'auto' : 'none'}>
                      <DayCell date={cell.date} chosen={false} onPress={pick} hidden={!folded} />
                    </Animated.View>
                  ))}
                </View>
              ))}
            </Animated.View>
          </Animated.View>
          <Pressable
            onPress={toggle}
            hitSlop={{ top: 6, bottom: 10, left: 120, right: 120 }}
            accessibilityRole="button"
            accessibilityLabel={folded ? 'Mở cả tháng' : 'Thu gọn lịch'}
            style={styles.handleArea}>
            <View style={styles.handle} />
          </Pressable>
        </View>
      </GestureDetector>

      <ScrollView ref={list} contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 120 }} indicatorStyle="white">
        {line.map((d, i) => {
          const sameMonth = (other?: Day) => !!other && other.date.slice(0, 7) === d.date.slice(0, 7);
          return (
            <View key={d.date}>
              {i > 0 && !sameMonth(line[i - 1]) && <MonthBreak date={d.date} />}
              <Entry day={d} joined={sameMonth(line[i + 1])} />
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

function DayCell({ date, chosen, onPress, hidden = false }: { date: string; chosen: boolean; onPress: (d: string) => void; hidden?: boolean }) {
  const { d, m } = parts(date);
  const today = date === TODAY;
  const great = greatDays.has(date);
  const ink = chosen ? '#FFFFFF' : today ? color.red : color.text;
  return (
    <Pressable
      onPress={() => onPress(date)}
      accessibilityRole="button"
      accessibilityElementsHidden={hidden}
      accessibilityState={{ selected: chosen }}
      accessibilityLabel={`${weekday(date)}, ${d} tháng ${m + 1}${today ? ', hôm nay' : ''}${great ? ', lễ trọng' : ''}`}
      style={styles.cell}>
      <View style={[styles.disc, chosen && { backgroundColor: today ? color.red : color.text }]}>
        <Text style={[type.body, { fontSize: 19, lineHeight: 25, color: ink }]} maxFontSizeMultiplier={1.2}>{d}</Text>
      </View>
      <View style={[styles.dot, great && { backgroundColor: color.text }]} />
    </Pressable>
  );
}

function Entry({ day, joined }: { day: Day; joined: boolean }) {
  const today = day.date === TODAY;
  return (
    <TimelineRow date={day.date} today={today} joined={joined}>
      {day.great && day.image ? (
        <View style={styles.feast} accessible accessibilityLabel={`${day.name}. ${day.detail}`}>
          <Image source={photos[day.image as keyof typeof photos]} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.64)', 'rgba(0,0,0,0.8)']} locations={[0, 0.55, 1]} style={styles.feastFade} />
          <Text style={[type.body, { fontSize: 20, lineHeight: 27, color: '#FFFFFF' }]}>{day.name}</Text>
          <Text style={[type.label, { lineHeight: 20, color: '#DDDDE0' }]}>{day.detail}</Text>
        </View>
      ) : (
        <Pressable
          disabled={!today}
          onPress={() => router.push('/read')}
          accessible
          accessibilityRole={today ? 'button' : 'text'}
          accessibilityLabel={[day.name, day.detail, today && 'Đọc bài'].filter(Boolean).join(', ')}
          style={({ pressed }) => [styles.entry, pressed && { opacity: 0.6 }]}>
          {day.image && <Image source={photos[day.image]} style={styles.small} contentFit="cover" />}
          <View style={{ flex: 1 }}>
            {day.name !== '' && <Text style={[type.body, { lineHeight: 23, marginBottom: 2, color: '#FFFFFF' }]}>{day.name}</Text>}
            <Text style={[type.label, { lineHeight: 20, color: color.quietOnBlack }]}>{day.detail}</Text>
          </View>
          {today && <Icon name="right" size={16} color={color.quietOnBlack} />}
        </Pressable>
      )}
    </TimelineRow>
  );
}

const styles = StyleSheet.create({
  head: { height: 44, paddingLeft: 20, paddingRight: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  names: { marginTop: 14, marginHorizontal: 16, flexDirection: 'row' },
  cellText: { flex: 1, textAlign: 'center' },
  cell: { flex: 1, height: ROW, alignItems: 'center', justifyContent: 'center' },
  disc: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 5, height: 5, marginTop: -5, borderRadius: 2.5 },
  handleArea: { height: 29, alignItems: 'center' },
  handle: { marginTop: 16, width: 36, height: 5, borderRadius: 3, backgroundColor: '#C9C9CE' },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  small: { width: 64, height: 64, borderRadius: 14, borderCurve: 'continuous' },
  feast: { height: 150, borderRadius: 20, borderCurve: 'continuous', overflow: 'hidden', justifyContent: 'flex-end', paddingHorizontal: 16, paddingBottom: 14 },
  feastFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 112 },
});
