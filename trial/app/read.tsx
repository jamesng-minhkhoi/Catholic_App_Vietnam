import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip, RoundButton } from '@/components/buttons';
import { ClockColour } from '@/components/clock-colour';
import { Icon } from '@/components/icon';
import { Passage } from '@/components/passage';
import { TextPanel } from '@/components/text-panel';
import { readings } from '@/data/sample';
import { color, motion, type } from '@/theme';

const sizes = [17, 19, 21, 24, 28];

export default function Read() {
  const { top } = useSafeAreaInsets();
  const [which, setWhich] = useState(0);
  const [step, setStep] = useState(2);
  const [dark, setDark] = useState(false);
  const [panel, setPanel] = useState(false);
  const [saved, setSaved] = useState<ReadonlySet<string>>(new Set());
  const [marks, setMarks] = useState<ReadonlySet<string>>(new Set(['first-14']));
  const page = useRef<ScrollViewInstance>(null);

  // While the panel is open the buttons leave, so more of the text shows above it.
  const quiet = useSharedValue(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    quiet.set(withTiming(panel ? 1 : 0, { duration: reduced ? 0 : panel ? motion.slow : motion.medium, easing: motion.curve }));
  }, [panel, quiet, reduced]);
  const leave = useAnimatedStyle(() => ({ opacity: 1 - quiet.value }));
  const arrive = useAnimatedStyle(() => ({ opacity: quiet.value }));
  const lift = useAnimatedStyle(() => ({ transform: [{ translateY: -90 * quiet.value }] }));

  const reading = readings[which];
  const size = sizes[step];
  const back = dark ? color.black : color.page;
  const ink = dark
    ? { text: '#FFFFFF', quiet: '#8A8A90', mark: color.highlightOnBlack }
    : { text: color.text, quiet: color.largeGrey, mark: color.highlight };
  const isSaved = saved.has(reading.id);

  const flip = (set: ReadonlySet<string>, id: string) => {
    const next = new Set(set);
    if (!next.delete(id)) next.add(id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    return next;
  };
  const marked = new Set([...marks].filter((m) => m.startsWith(`${reading.id}-`)).map((m) => Number(m.split('-')[1])));
  const text = { ...type.body, fontSize: size, lineHeight: Math.round((size * 35) / 21), color: ink.text };

  return (
    <View style={{ flex: 1, backgroundColor: back }}>
      <ClockColour on={dark ? 'black' : 'white'} />
      <Animated.View style={[{ flex: 1 }, lift]}>
      <ScrollView
        ref={page}
        contentInsetAdjustmentBehavior="never"
        indicatorStyle={dark ? 'white' : 'black'}
        contentContainerStyle={{ paddingTop: top + 73, paddingHorizontal: 20, paddingBottom: panel ? 380 : 150 }}>
        <Animated.View accessibilityRole="tablist" style={[styles.chips, leave]}>
          {readings.map((r, i) => (
            <Chip key={r.id} label={r.title} selected={i === which} onBlack={dark} onPress={() => { setWhich(i); page.current?.scrollTo({ y: 0, animated: false }); }} />
          ))}
        </Animated.View>
        <Text accessibilityRole="header" style={[type.title, { marginTop: 30, color: ink.text }]} maxFontSizeMultiplier={1.3}>
          {reading.title}{'\n'}<Text style={{ color: ink.quiet }}>{reading.reference}</Text>
        </Text>
        {reading.paragraphs.map((verses, i) => (
          <Passage
            key={`${reading.id}-${i}`}
            verses={verses}
            chapter={i === 0 ? reading.chapter : undefined}
            size={size}
            ink={ink}
            marked={marked}
            onMark={(n) => setMarks((now) => flip(now, `${reading.id}-${n}`))}
          />
        ))}
        {reading.plain.map((p, i) => <Text key={i} allowFontScaling={false} style={[text, { marginTop: 16 }]}>{p}</Text>)}
      </ScrollView>
      </Animated.View>

      {/* Scripture only fades at the edges. It is never blurred. */}
      <LinearGradient pointerEvents="none" colors={[back, back, `${back}00`]} locations={[0, 0.72, 1]} style={[styles.topFade, { height: top + 72 }]} />
      {!panel && <LinearGradient pointerEvents="none" colors={[`${back}00`, back]} locations={[0, 0.88]} style={styles.bottomFade} />}

      <Animated.Text style={[type.label, styles.reference, { top: top + 19, color: ink.quiet }, arrive]} accessibilityElementsHidden maxFontSizeMultiplier={1.2}>{reading.reference}</Animated.Text>
      {panel && <Pressable accessibilityLabel="Đóng bảng chữ" style={StyleSheet.absoluteFill} onPress={() => setPanel(false)} />}
      <Animated.View pointerEvents={panel ? 'none' : 'auto'} accessibilityElementsHidden={panel} style={[styles.head, { top: top + 11 }, leave]}>
        <RoundButton label="Quay lại" onBlack={dark} onPress={() => router.back()}><Icon name="left" color={ink.text} /></RoundButton>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <RoundButton label="Cỡ chữ" onBlack={dark} selected={panel} onPress={() => setPanel((p) => !p)}>
            <Text style={[type.body, { color: ink.text }]} allowFontScaling={false}>Aa</Text>
          </RoundButton>
          <RoundButton label={isSaved ? 'Đã lưu' : 'Lưu'} onBlack={dark} selected={isSaved} onPress={() => setSaved((now) => flip(now, reading.id))}>
            <Icon name="save" color={ink.text} solid={isSaved} />
          </RoundButton>
        </View>
      </Animated.View>

      <TextPanel open={panel} onClose={() => setPanel(false)} step={step} steps={sizes.length} onStep={setStep} dark={dark} onDark={setDark} />
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: 10, marginLeft: -2 },
  topFade: { position: 'absolute', left: 0, right: 0, top: 0 },
  bottomFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 150 },
  reference: { position: 'absolute', left: 70, right: 70, textAlign: 'center' },
  head: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
});
