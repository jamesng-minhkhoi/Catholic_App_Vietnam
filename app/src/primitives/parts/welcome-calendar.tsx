import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme/use-theme';
import { motion, tokenTiming, useReducedMotionSafe } from '@/theme/motion';
import { AppText } from '../app-text';
import { Icon } from '../icon';
import type { PictureSource } from '../avatar';

export function PreviewMonth({ heading, children }: { heading: ReactNode; children: ReactNode }) {
  const { haven, gap, space, color, shadow, radius, size } = useTheme();
  const side = size.vestmentLarge;
  return (
    <View style={{ minHeight: haven.calendar, paddingTop: gap.row + 1, paddingHorizontal: gap.row, paddingBottom: space.s8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: space.s8 }}>
        {heading}
        <View style={{ flexDirection: 'row', gap: space.s8 }}>
          {(['chevron-left', 'chevron-right'] as const).map(name => (
            <View key={name} style={{ width: side, height: side, borderRadius: radius.circle, backgroundColor: color.page,
              boxShadow: shadow.havenArrow, justifyContent: 'center', alignItems: 'center' }}>
              <Icon name={name} size="iconClear" />
            </View>
          ))}
        </View>
      </View>
      {children}
      <View style={{ width: space.s32, height: space.s4, alignSelf: 'center', backgroundColor: color.havenHandle,
        borderRadius: space.s4, marginTop: size.feastDot }} />
    </View>
  );
}

export function PreviewDay({ chosen, children }: { chosen?: boolean; children: ReactNode }) {
  const { haven, color, radius } = useTheme();
  const reduced = useReducedMotionSafe();
  const scale = useSharedValue(1);
  useEffect(() => {
    if (chosen && !reduced) scale.set(withSequence(tokenTiming(motion.havenScale, 'quick'), tokenTiming(1, 'quick')));
  }, [chosen, reduced, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <Animated.View style={[{ width: '100%', marginTop: 1, maxWidth: haven.day, aspectRatio: 1, borderRadius: radius.circle,
      backgroundColor: chosen ? color.red : undefined, alignItems: 'center', justifyContent: 'center' }, style]}>
      {children}
    </Animated.View>
  );
}

type Feast = { weekday: string; day: string | number; thumb?: PictureSource; title?: string; subtitle?: string };
export function PreviewFeast({ weekday, day, thumb, title, subtitle }: Feast) {
  const { haven, gap, space, radius, color, gradient } = useTheme();
  const inset = space.s12 + 1;
  return (
    <View style={{ flexDirection: 'row', minHeight: haven.agenda, padding: inset, gap: gap.searchIcon,
      backgroundColor: color.page, borderBottomLeftRadius: radius.havenPanel, borderBottomRightRadius: radius.havenPanel }}>
      <View style={{ minWidth: haven.rail, alignItems: 'center' }}>
        <AppText type="small">{weekday}</AppText>
        <AppText type="havenDay">{day}</AppText>
        <View style={{ flex: 1, width: 1, backgroundColor: color.havenRail, marginBottom: space.s4 + 1 }} />
      </View>
      <View style={{ flex: 1, marginBottom: space.s12 }}>
        <View style={{ minHeight: haven.feast, flexGrow: 1, overflow: 'hidden', borderRadius: space.s16,
          padding: inset, gap: space.s4, justifyContent: 'flex-end' }}>
          <Image source={thumb} accessible={false} style={StyleSheet.absoluteFill} />
          <LinearGradient {...gradient.havenFeast} style={StyleSheet.absoluteFill} />
          <View style={{ maxWidth: haven.feastTitle }}>
            <AppText type="havenFeast">{title}</AppText>
          </View>
          <AppText type="label" tone="textQuietOnGlass">{subtitle}</AppText>
        </View>
      </View>
    </View>
  );
}
