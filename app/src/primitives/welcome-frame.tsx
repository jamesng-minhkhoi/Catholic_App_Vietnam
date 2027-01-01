import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { ThemeScope, useTheme } from '@/theme/use-theme';
import { motion, tokenTiming, useReducedMotionSafe } from '@/theme/motion';
import { AppText } from './app-text';
import { Button } from './button';
import { GlassSurface } from './glass-surface';
import { TextScaleContext } from './parts/text-scale-context';
import { useLargeText } from './parts/use-large-text';
import { Press } from './press';

type Props = {
  page: number; title: string; body: string; sample: string; skipLabel: string; next: string; error?: string;
  onSkip: () => void; onNext: () => void; children: ReactNode;
};
const illustration = { maxFontSizeMultiplier: 1 };
const heading = { maxFontSizeMultiplier: 2 };
const art = [require('../../assets/photos/haven-v5-1.webp'), require('../../assets/photos/haven-v5-2.webp'), require('../../assets/photos/haven-v5-3.webp')];

function header(props: Props, theme: ReturnType<typeof useTheme>) {
  const { size, space } = theme;
  const target = Platform.OS === 'android' ? size.avatar : size.touchMin;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Image source={require('../../assets/beta-icon.png')} accessible={false}
        style={{ width: size.avatar, height: size.avatar, borderRadius: space.s12 }} />
      <View style={{ flexShrink: 1 }}><GlassSurface variant="welcome" radius="pill">
        <Press label={props.skipLabel} onPress={props.onSkip}>
          <View style={{ minHeight: target, justifyContent: 'center', paddingHorizontal: space.s20 }}>
            <AppText type="button" tone="onPhoto">{props.skipLabel}</AppText>
          </View>
        </Press>
      </GlassSurface></View>
    </View>
  );
}
function copy(props: Props, theme: ReturnType<typeof useTheme>, pageLabel: string) {
  return <View style={{ marginTop: theme.space.s12, gap: theme.haven.heroCopyGap }}>
    <TextScaleContext.Provider value={heading}><AppText type="title" tone="onPhoto" role="header" label={pageLabel}>{props.title}</AppText></TextScaleContext.Provider>
    <AppText tone="onPhoto">{props.body}</AppText>
  </View>;
}
function pagination(props: Props, theme: ReturnType<typeof useTheme>) {
  const { haven, color, space } = theme;
  return <>
    <View style={{ marginTop: haven.sampleGap }}><AppText type="label" align="center" tone="onPhotoSecondary">{props.sample}</AppText></View>
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.s8, marginTop: haven.dotTopGap }}>
      {art.map((_, i) => <View key={i} style={{ width: haven.dot, height: haven.dot, borderRadius: haven.dot,
        backgroundColor: props.page === i ? color.onPhoto : color.havenDot }} />)}
    </View>
  </>;
}
function background(page: number, theme: ReturnType<typeof useTheme>, reduced: boolean, scrimHeight: number) {
  const { haven, gradient } = theme;
  const top = [gradient.havenV5Top1, gradient.havenV5Top2, gradient.havenV5Top3];
  const bottom = [gradient.havenV5Bottom1, gradient.havenV5Bottom2, gradient.havenV5Bottom3];
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Image source={art[page]} contentFit="cover" contentPosition={{ left: '50%', top: 0 }} transition={reduced ? 0 : motion.fast}
      accessible={false} style={StyleSheet.absoluteFill} />
    <LinearGradient {...top[page]} style={{ position: 'absolute', top: 0, width: '100%', height: scrimHeight }} />
    <LinearGradient {...bottom[page]} style={{ position: 'absolute', bottom: 0, width: '100%', height: haven.scrimBottom }} />
  </View>;
}
function useWelcomeFade(page: number, reduced: boolean) {
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (!reduced) { opacity.set(0); opacity.set(tokenTiming(1, 'fast')); }
  }, [page, reduced, opacity]);
  return useAnimatedStyle(() => ({ opacity: reduced ? 1 : opacity.get() }));
}
function useWelcomeAnnouncement(props: Props, label: string, scroll: React.RefObject<ComponentRef<typeof ScrollView> | null>) {
  const previous = useRef(props.page);
  useEffect(() => {
    if (previous.current !== props.page) {
      scroll.current?.scrollTo({ y: 0, animated: false });
      AccessibilityInfo.announceForAccessibility([label, props.body].join('. '));
      previous.current = props.page;
    }
    if (props.error) AccessibilityInfo.announceForAccessibility(props.error);
  }, [props.page, label, props.body, props.error, scroll]);
}
export function WelcomeFrame(props: Props) {
  const { height, width } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [copyHeight, setCopyHeight] = useState(0);
  const theme = useTheme();
  const { haven, color, gap, space } = theme;
  const large = useLargeText();
  const reduced = useReducedMotionSafe();
  const fade = useWelcomeFade(props.page, reduced);
  const top = Math.max(haven.top, safe.top + gap.rowAccessory);
  const inset = Math.max(haven.side, safe.left, safe.right);
  const before = large ? haven.phoneLargeGap : Math.max(haven.phoneMinGap, haven.phoneTopGap + Math.min(0, height - haven.height));
  const scrimHeight = large ? Math.max(haven.scrimTop, top + copyHeight + haven.phoneTopGap) : haven.scrimTop;
  const pageLabel = [props.title, [props.page + 1, art.length].join('/')].join(', ');
  useWelcomeAnnouncement(props, pageLabel, scroll);
  const action = <ThemeScope mode="light"><Button variant="main" label={props.next} onPress={props.onNext} /></ThemeScope>;
  const failure = props.error && <AppText tone="onPhoto" role="alert">{props.error}</AppText>;
  return <ThemeScope mode="dark">
    <StatusBar style="light" />
    <View style={{ flex: 1, backgroundColor: color.havenBase }}>
      <ScrollView testID="welcome-scroll" ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
        {background(props.page, theme, reduced, scrimHeight)}
        <View style={{ width: Math.min(width, haven.width), alignSelf: 'center', paddingTop: top, flexGrow: 1 }}>
          <View onLayout={({ nativeEvent }) => setCopyHeight(Math.ceil(nativeEvent.layout.height))} style={{ paddingHorizontal: inset }}>{header(props, theme)}{copy(props, theme, pageLabel)}</View>
          <Animated.View key={props.page} style={[{ marginTop: before }, fade]}>
            <ThemeScope mode={theme.dark ? 'dark' : 'light'}><TextScaleContext.Provider value={illustration}>{props.children}</TextScaleContext.Provider></ThemeScope>
          </Animated.View>
          {pagination(props, theme)}
          {!large && <View style={{ paddingHorizontal: inset, marginTop: haven.ctaGap, paddingBottom: Math.max(haven.bottom, safe.bottom) }}>{failure}{action}</View>}
        </View>
      </ScrollView>
      {large && <View style={{ alignSelf: 'center', width: Math.min(width, haven.width), paddingHorizontal: inset, paddingTop: space.s16,
        paddingBottom: Math.max(haven.bottom, safe.bottom), gap: space.s8, backgroundColor: color.havenBase }}>{failure}{action}</View>}
    </View>
  </ThemeScope>;
}
