import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemeScope, useTheme } from '@/theme/use-theme';
import { AppText } from './app-text';
import { Button } from './button';
import { GlassSurface } from './glass-surface';
import { TextScaleContext } from './parts/text-scale-context';
import { useLargeText } from './parts/use-large-text';
import { Press } from './press';

type Props = {
  page: number;
  title: string;
  body: string;
  sample: string;
  skipLabel: string;
  next: string;
  error?: string;
  onSkip: () => void;
  onNext: () => void;
  children: ReactNode;
};

const illustration = { maxFontSizeMultiplier: 1 };
const heading = { maxFontSizeMultiplier: 2 };

const art = [
  require('../../assets/photos/giang-sinh-wide.webp'),
  require('../../assets/photos/truyen-tin-wide.webp'),
  require('../../assets/photos/chartres-lancets.webp'),
];

function header(props: Props, theme: ReturnType<typeof useTheme>) {
  const { size, space } = theme;
  const target = Platform.OS === 'android' ? size.avatar : size.touchMin;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Image source={require('../../assets/beta-icon.png')} accessible={false}
        style={{ width: size.avatar, height: size.avatar, borderRadius: space.s12 }} />
      <View style={{ flexShrink: 1 }}>
        <GlassSurface variant="welcome" radius="pill">
          <Press label={props.skipLabel} onPress={props.onSkip}>
            <View style={{ minHeight: target, justifyContent: 'center', paddingHorizontal: space.s20 }}>
              <AppText type="label" tone="onPhoto">{props.skipLabel}</AppText>
            </View>
          </Press>
        </GlassSurface>
      </View>
    </View>
  );
}

function copy(props: Props, theme: ReturnType<typeof useTheme>, pageLabel: string) {
  const { haven, gap, space, color } = theme;
  return (
    <>
      <View style={{ marginTop: gap.groupTight }}>
        <AppText type="small" align="center" tone="textQuiet">{props.sample}</AppText>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.s8, marginTop: gap.searchIcon + space.s2 }}>
        {art.map((_, i) => <View key={i} style={{ width: haven.dot, height: haven.dot, borderRadius: haven.dot,
          backgroundColor: props.page === i ? color.onPhoto : color.havenDot }} />)}
      </View>
      <View style={{ marginTop: haven.copyGap, gap: gap.rowAccessory }}>
        <TextScaleContext.Provider value={heading}>
          <AppText type="name" role="header" label={pageLabel}>{props.title}</AppText>
        </TextScaleContext.Provider>
        <AppText tone="textQuietOnGlass">{props.body}</AppText>
      </View>
    </>
  );
}

function background(page: number, theme: ReturnType<typeof useTheme>) {
  return (
    <View needsOffscreenAlphaCompositing style={{ position: 'absolute', left: 0, right: 0, top: 0, height: theme.haven.art, opacity: theme.haven.opacity }}>
      <Image key={page} source={art[page]} contentFit="cover" contentPosition={{ left: '50%', top: '34%' }}
        accessible={false} style={StyleSheet.absoluteFill} />
      <LinearGradient {...theme.gradient.havenArt} style={StyleSheet.absoluteFill} />
    </View>
  );
}

export function WelcomeFrame(props: Props) {
  const { height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const theme = useTheme();
  const { haven, color, gap, size, space } = theme;
  const top = Math.max(haven.top, safe.top + gap.rowAccessory);
  const demo = props.page === 2 ? haven.churches : haven.demo;
  const large = useLargeText();
  const before = Math.max(space.s16, haven.demoTop + Math.min(0, height - haven.height) - top - size.avatar);
  const inset = Math.max(haven.side, safe.left, safe.right);
  const action = (
    <ThemeScope mode="light">
      <Button variant="welcome" label={props.next} onPress={props.onNext} />
    </ThemeScope>
  );
  const failure = props.error && <AppText role="alert">{props.error}</AppText>;
  const previous = useRef(props.page);
  const pageLabel = [props.title, [props.page + 1, art.length].join('/')].join(', ');
  useEffect(() => {
    if (previous.current !== props.page) {
      scroll.current?.scrollTo({ y: 0, animated: false });
      AccessibilityInfo.announceForAccessibility([pageLabel, props.body].join('. '));
      previous.current = props.page;
    }
    if (props.error) AccessibilityInfo.announceForAccessibility(props.error);
  }, [props.page, pageLabel, props.body, props.error]);
  return (
    <ThemeScope mode="dark">
      <StatusBar style="light" />
      {large && <View pointerEvents="none" style={{ height: safe.top, backgroundColor: color.havenBase }} />}
      <ScrollView testID="welcome-scroll" ref={scroll} style={{ flex: 1, backgroundColor: color.havenBase }}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: inset, paddingTop: large ? top - safe.top : top,
          paddingBottom: large ? space.s16 : Math.max(haven.bottom, safe.bottom - gap.rowAccessory) }}>
        {background(props.page, theme)}
        {header(props, theme)}
        <View style={{ marginTop: large ? space.s24 : before + haven.demo - demo }}>
          <GlassSurface variant="welcome" radius="havenFrame">
            <View style={{ padding: gap.rowAccessory }}>
              <ThemeScope mode="light">
                <View style={{ backgroundColor: color.onPhoto, minHeight: demo - space.s12, borderRadius: theme.radius.havenPanel }}>
                  <TextScaleContext.Provider value={illustration}>{props.children}</TextScaleContext.Provider>
                </View>
              </ThemeScope>
            </View>
          </GlassSurface>
        </View>
        {copy(props, theme, pageLabel)}
        <View style={{ flexGrow: 1, minHeight: space.s24 }} />
        {!large && <>{failure}{action}</>}
      </ScrollView>
      {large && (
        <View style={{ paddingHorizontal: inset, paddingTop: space.s16, paddingBottom: Math.max(haven.bottom, safe.bottom),
          gap: space.s8, backgroundColor: color.havenBase }}>
          {failure}{action}
        </View>
      )}
    </ThemeScope>
  );
}
