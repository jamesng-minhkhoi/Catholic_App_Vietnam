import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';

const hasGlass = Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

function useReduceTransparency() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    AccessibilityInfo.isReduceTransparencyEnabled().then(setOn);
    const listener = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setOn);
    return () => listener.remove();
  }, []);
  return on;
}

/** For parts that float over content. Real glass on iOS 26, blur on older iPhones, solid elsewhere. */
export function GlassSurface({ radius, dark = false, children }: { radius: number; dark?: boolean; children: ReactNode }) {
  const reduce = useReduceTransparency();
  if (reduce || Platform.OS !== 'ios') {
    return <View style={[styles.lift, { borderRadius: radius, backgroundColor: dark ? '#1C1C1E' : '#FFFFFF' }]}>{children}</View>;
  }
  if (hasGlass) {
    return (
      <GlassView glassEffectStyle="regular" key={String(dark)} colorScheme={dark ? 'dark' : 'light'} style={{ borderRadius: radius }}>
        {children}
      </GlassView>
    );
  }
  return (
    <View style={[styles.lift, { borderRadius: radius }]}>
      <BlurView intensity={30} tint={dark ? 'dark' : 'light'} style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]} />
      <View style={[StyleSheet.absoluteFill, { borderRadius: radius, backgroundColor: dark ? 'rgba(34,34,36,0.76)' : 'rgba(255,255,255,0.72)' }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ lift: { boxShadow: '0 8px 28px rgba(0,0,0,0.14)' } });
