import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import { PhotoFill } from './photo-fill';
import { useLargeText } from './use-large-text';

const photos = {
  rose: require('../../../assets/photos/chartres-rose.webp'),
  lancets: require('../../../assets/photos/chartres-lancets.webp'),
};

export type WindowPhoto = keyof typeof photos;

function usePlainBackground() {
  const [plain, setPlain] = useState(true);
  useEffect(() => {
    let revision = 0;
    async function readSettings() {
      const current = ++revision;
      try {
        const flags = await (Platform.OS === 'ios'
          ? Promise.all([AccessibilityInfo.isDarkerSystemColorsEnabled(), AccessibilityInfo.isReduceTransparencyEnabled()])
          : [await AccessibilityInfo.isHighTextContrastEnabled()]);
        if (current === revision) setPlain(flags.some(Boolean));
      } catch {
        if (current === revision) setPlain(true);
      }
    }
    const events = Platform.OS === 'ios'
      ? ['darkerSystemColorsChanged', 'reduceTransparencyChanged'] as const
      : ['highTextContrastChanged'] as const;
    const listeners = events.map(event => AccessibilityInfo.addEventListener(event, readSettings));
    void readSettings();
    return () => {
      revision++;
      listeners.forEach(listener => listener.remove());
    };
  }, []);
  return plain;
}

export function StainedGlass({ photo, small, after }: { photo: WindowPhoto; small?: boolean; after?: number }) {
  const theme = useTheme();
  const large = useLargeText();
  const plain = usePlainBackground();
  if (!theme.dark || large || plain) return null;
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.space, small && { height: theme.space.s32 },
        after !== undefined && { position: 'absolute', left: after + theme.space.s4, right: theme.space.s4, top: 0 }]}>
      <PhotoFill source={photos[photo]} contain />
    </View>
  );
}

const styles = StyleSheet.create({
  space: { flexGrow: 1, overflow: 'hidden', opacity: 0.16 },
});
