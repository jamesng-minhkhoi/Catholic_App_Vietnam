import * as Brightness from 'expo-brightness';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { GlassSurface } from '@/components/glass-surface';
import { Icon } from '@/components/icon';
import { Press } from '@/components/press';
import { color, motion, type } from '@/theme';

type Props = {
  open: boolean;
  onClose: () => void;
  step: number;
  steps: number;
  onStep: (next: number) => void;
  dark: boolean;
  onDark: (next: boolean) => void;
};

export function TextPanel({ open, onClose, step, steps, onStep, dark, onDark }: Props) {
  const { bottom } = useSafeAreaInsets();
  const ink = dark ? '#FFFFFF' : color.text;
  const off = dark ? '#8A8A90' : '#77777C';
  const reduced = useReducedMotion();
  const [height, setHeight] = useState(400);
  const shown = useSharedValue(0);

  // transitions.dev "Panel reveal": 400 ms in, 350 ms out.
  useEffect(() => {
    shown.set(withTiming(open ? 1 : 0, { duration: open ? motion.slow : motion.medium, easing: motion.curve }));
  }, [open, shown]);
  const move = useAnimatedStyle(() =>
    reduced ? { transform: [{ translateY: shown.value > 0.5 ? 0 : height + 60 }] } : { transform: [{ translateY: (1 - shown.value) * (height + 60) }] },
  );

  const close = Gesture.Pan()
    .activeOffsetY([-8, 8])
    .failOffsetX([-16, 16])
    .onUpdate((e) => shown.set(Math.min(1, 1 - e.translationY / (height + 60))))
    .onEnd((e) => {
      const leaving = e.velocityY > 500 || shown.value < 0.6;
      shown.set(withTiming(leaving ? 0 : 1, { duration: motion.medium, easing: motion.curve }));
      if (leaving) scheduleOnRN(onClose);
    });

  const change = (by: number) => {
    const next = Math.min(steps - 1, Math.max(0, step + by));
    if (next === step) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onStep(next);
  };

  return (
    <Animated.View
      pointerEvents={open ? 'auto' : 'none'}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      style={[styles.place, { bottom: Math.max(8, bottom - 26) }, move]}>
      <GestureDetector gesture={close}>
      <View>
      <GlassSurface radius={38} dark={dark}>
        <View style={styles.inside}>
          <View style={styles.head}>
            <Press to={0.95} accessibilityLabel="Đóng" onPress={onClose} style={styles.close}><Icon name="close" color={ink} /></Press>
            <Text accessibilityRole="header" style={[type.body, { color: ink }]} maxFontSizeMultiplier={1.4}>Chữ và màu trang</Text>
          </View>

          <View style={styles.sizes}>
            <Pressable accessibilityRole="button" accessibilityLabel="Chữ nhỏ hơn" accessibilityState={{ disabled: step === 0 }} onPress={() => change(-1)} style={styles.size}>
              <Text style={[type.body, { color: step === 0 ? off : ink }]} allowFontScaling={false}>A</Text>
            </Pressable>
            <View style={{ width: 1, height: 24, backgroundColor: 'rgba(118,118,128,0.35)' }} />
            <Pressable accessibilityRole="button" accessibilityLabel="Chữ lớn hơn" accessibilityState={{ disabled: step === steps - 1 }} onPress={() => change(1)} style={styles.size}>
              <Text style={[type.body, { fontSize: 27, lineHeight: 34, color: step === steps - 1 ? off : ink }]} allowFontScaling={false}>A</Text>
            </Pressable>
          </View>

          <BrightnessSlider ink={ink} />

          <View style={styles.pages}>
            <PageChoice label="Sáng" back="#FFFFFF" ink={color.text} chosen={!dark} onPress={() => onDark(false)} />
            <PageChoice label="Tối" back="#1C1C1E" ink="#FFFFFF" chosen={dark} onPress={() => onDark(true)} />
          </View>
        </View>
      </GlassSurface>
      </View>
      </GestureDetector>
    </Animated.View>
  );
}

function PageChoice({ label, back, ink, chosen, onPress }: { label: string; back: string; ink: string; chosen: boolean; onPress: () => void }) {
  return (
    <Press
      accessibilityRole="radio"
      accessibilityLabel={`Trang ${label.toLowerCase()}`}
      accessibilityState={{ checked: chosen }}
      onPress={onPress}
      style={[styles.page, { backgroundColor: back }, chosen && { boxShadow: `inset 0 0 0 2.5px ${back === '#FFFFFF' ? color.text : '#FFFFFF'}` }]}>
      <Text style={[type.body, { fontSize: 24, lineHeight: 30, color: ink }]} allowFontScaling={false}>Aa</Text>
      <Text style={[type.label, { lineHeight: 20, color: ink }]} maxFontSizeMultiplier={1.2}>{label}</Text>
    </Press>
  );
}

function BrightnessSlider({ ink }: { ink: string }) {
  const [value, setValue] = useState(0.55);
  const [width, setWidth] = useState(1);
  const at = useSharedValue(0.55);
  const from = useSharedValue(0);
  const held = useSharedValue(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    Brightness.getBrightnessAsync().then((now) => { at.set(now); setValue(now); }).catch(() => {});
  }, [at]);

  const apply = (next: number) => { Brightness.setBrightnessAsync(next).catch(() => {}); };
  const change = (next: number) => { const v = Math.min(1, Math.max(0.05, next)); at.set(v); setValue(v); apply(v); };

  // transitions.dev "Magnetic slider": the thumb grows to 106% while held.
  const drag = Gesture.Pan()
    .activeOffsetX([-4, 4])
    .onBegin(() => held.set(withTiming(1, { duration: 180 })))
    .onStart(() => from.set(at.value))
    .onUpdate((e) => {
      const next = Math.min(1, Math.max(0.05, from.value + e.translationX / width));
      at.set(next);
      scheduleOnRN(apply, next);
    })
    .onFinalize(() => { held.set(withTiming(0, { duration: 180 })); scheduleOnRN(setValue, at.value); });

  const thumb = useAnimatedStyle(() => ({ left: at.value * width - 19, transform: [{ scale: reduced ? 1 : 1 + held.value * 0.06 }] }));
  const fill = useAnimatedStyle(() => ({ width: at.value * width }));

  return (
    <View style={styles.brightness}>
      <Icon name="moon" size={20} color={ink} />
      <GestureDetector gesture={drag}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Độ sáng"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => change(value + (e.nativeEvent.actionName === 'increment' ? 0.1 : -0.1))}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          style={{ flex: 1, height: 48 }}>
          <View style={[styles.track, { right: 0, backgroundColor: 'rgba(118,118,128,0.3)' }]} />
          <Animated.View style={[styles.track, { backgroundColor: ink }, fill]} />
          <Animated.View style={[styles.thumb, thumb]} />
        </View>
      </GestureDetector>
      <Icon name="sun" size={22} color={ink} />
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: 8, right: 8 },
  inside: { paddingTop: 16, paddingHorizontal: 18, paddingBottom: 22 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(118,118,128,0.18)', alignItems: 'center', justifyContent: 'center' },
  sizes: { marginTop: 14, height: 52, borderRadius: 26, backgroundColor: 'rgba(118,118,128,0.18)', flexDirection: 'row', alignItems: 'center' },
  size: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'center' },
  brightness: { marginTop: 8, paddingHorizontal: 6, flexDirection: 'row', alignItems: 'center', gap: 12 },
  track: { position: 'absolute', left: 0, top: 21, height: 6, borderRadius: 3 },
  thumb: { position: 'absolute', top: 12, width: 38, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF', boxShadow: '0 1px 6px rgba(0,0,0,0.2)' },
  pages: { marginTop: 6, flexDirection: 'row', gap: 10 },
  page: { flex: 1, height: 76, borderRadius: 18, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
});
