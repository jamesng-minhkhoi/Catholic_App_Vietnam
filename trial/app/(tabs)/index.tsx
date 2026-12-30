import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useReducedMotion, useSharedValue } from 'react-native-reanimated';

import { ClockColour } from '@/components/clock-colour';
import { MainButton } from '@/components/buttons';
import { Press } from '@/components/press';
import { color, type } from '@/theme';

const HERO = 492;
const SHEET = 456;

export default function Today() {
  const { width, height } = useWindowDimensions();
  const y = useSharedValue(0);
  const reduced = useReducedMotion();
  const onScroll = useAnimatedScrollHandler((e) => y.set(e.contentOffset.y));
  // The photo grows when the page is pulled down.
  const photo = useAnimatedStyle(() => {
    const pull = Math.max(0, -y.value);
    return { transform: [{ translateY: -pull / 2 }, { scale: reduced ? 1 : 1 + pull / HERO }] };
  });
  const k = width / 390;

  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <ClockColour on="photo" />
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentInsetAdjustmentBehavior="never" contentContainerStyle={{ minHeight: height + 1 }}>
        <Animated.View style={[styles.hero, photo]}>
          <Image
            source={require('@assets/photos/hero.jpg')}
            style={{ position: 'absolute', left: -110 * k, top: -186, width: 540 * k, height: 720 }}
            contentFit="cover"
            accessible={false}
          />
          <LinearGradient
            colors={['rgba(8,12,18,0.45)', 'rgba(8,12,18,0.08)', 'rgba(8,12,18,0.3)', 'rgba(8,12,18,0.4)']}
            locations={[0, 0.28, 0.66, 1]}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={['rgba(8,12,18,0)', 'rgba(8,12,18,0.5)', 'rgba(8,12,18,0.62)']}
            locations={[0, 0.55, 1]}
            style={styles.words}
          />
        </Animated.View>

        <View style={styles.titleBlock}>
          <Text accessibilityRole="header" style={[type.title, { color: '#FFFFFF' }]} maxFontSizeMultiplier={1.3}>
            {'Trong tuần Bát\u00A0Nhật Giáng\u00A0Sinh\n'}
            <Text style={{ color: '#C3C9D1' }}>Thứ Tư, 30 tháng 12</Text>
          </Text>
          <Text style={[type.label, { marginTop: 6, color: '#DDE1E6' }]} maxFontSizeMultiplier={1.4}>Áo lễ trắng, 22 tháng 11 âm</Text>
        </View>

        <View style={[styles.sheet, { minHeight: height - SHEET }]}>
          <View style={{ flexDirection: 'row' }}>
            <MainButton label="Đọc bài" onPress={() => router.push('/read')} />
          </View>
          <View style={styles.stats}>
            <Stat value="17:30" label="Thánh lễ gần nhất" tint={color.red} onPress={() => router.navigate('/churches')} />
            <Stat value="3.1" label="Chúa Hiển Linh" tint={color.text} onPress={() => router.navigate({ pathname: '/calendar', params: { date: '2027-01-03' } })} />
          </View>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

function Stat({ value, label, tint, onPress }: { value: string; label: string; tint: string; onPress: () => void }) {
  return (
    <Press accessibilityLabel={`${label}, ${value}`} onPress={onPress} style={styles.stat}>
      <Text style={[type.number, { color: tint, fontVariant: ['tabular-nums'] }]} maxFontSizeMultiplier={1.3}>{value}</Text>
      <Text style={[type.label, { marginTop: -3, color: color.quiet }]} maxFontSizeMultiplier={1.6}>{label}</Text>
    </Press>
  );
}

const styles = StyleSheet.create({
  hero: { position: 'absolute', left: 0, right: 0, top: 0, height: HERO, overflow: 'hidden', backgroundColor: '#1B2430' },
  words: { position: 'absolute', left: 0, right: 0, top: 230, height: 262 },
  titleBlock: { height: SHEET, paddingHorizontal: 20, paddingBottom: 25, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 28, borderTopRightRadius: 28, borderCurve: 'continuous',
    backgroundColor: color.page, paddingHorizontal: 16, paddingTop: 24, paddingBottom: 110,
  },
  stats: { marginTop: 20, flexDirection: 'row', gap: 10 },
  stat: { flex: 1, borderRadius: 20, borderCurve: 'continuous', backgroundColor: color.group, paddingHorizontal: 18, paddingTop: 17, paddingBottom: 18 },
});
