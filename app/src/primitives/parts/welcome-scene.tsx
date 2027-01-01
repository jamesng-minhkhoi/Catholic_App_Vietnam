import type { ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { ThemeScope, useTheme, type RadiusName } from '@/theme/use-theme';
import { AppText } from '../app-text';
import { GlassSurface } from '../glass-surface';
import { Icon, type IconName } from '../icon';
import { Stack } from '../stack';
import { Reveal } from './welcome-demo';

const feet = [require('../../../assets/photos/haven-v5-1-foot.webp'), require('../../../assets/photos/haven-v5-2-foot.webp'), require('../../../assets/photos/haven-v5-3-foot.webp')];
// Transparent aperture cut from an actual, licensed, front-facing stock photograph.
const stockPhone = require('../../../assets/photos/haven-phone-stock.webp');
const stockAspect = 909 / 1838;
const stockScreenInsetRatio = 0.046;
const radii: RadiusName[] = ['havenCalendarGlass', 'havenReaderGlass', 'havenChurchGlass'];

function DeviceStatus() {
  const { space } = useTheme();
  return <View style={{ paddingHorizontal: space.s20, paddingTop: space.s12, paddingBottom: space.s8 }}>
    <AppText type="small">9:41</AppText>
  </View>;
}
export function WelcomeDeviceNav({ icons }: { icons: IconName[] }) {
  const { space, color, radius, size, shadow } = useTheme();
  return <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.s12, paddingVertical: space.s12 }}>
    {icons.map((icon) => <View key={icon} style={{ width: size.roundButton, height: size.roundButton, borderRadius: radius.circle,
      justifyContent: 'center', alignItems: 'center', backgroundColor: color.page, boxShadow: shadow.havenArrow }}><Icon name={icon} /></View>)}
  </View>;
}
function phone(child: ReactNode, theme: ReturnType<typeof useTheme>, factor: number, label?: string) {
  const { haven, color, radius } = theme;
  const width = haven.phoneWidth * factor;
  const height = width / stockAspect;
  const inset = width * stockScreenInsetRatio;
  const screenWidth = width - 2 * inset;
  const scale = screenWidth / haven.width;
  return <View pointerEvents="none" accessible={Boolean(label)} accessibilityRole={label ? 'image' : undefined} accessibilityLabel={label} style={{
    width, height: haven.sceneHeight * factor, alignSelf: 'center', overflow: 'hidden' }}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: inset, top: inset,
      width: screenWidth, height: height - 2 * inset, borderRadius: radius.havenPhoneInner * scale, backgroundColor: color.page, overflow: 'hidden' }}>
      <View style={{ width: haven.width, height: haven.phoneViewport, transform: [{ scale }], transformOrigin: [0, 0, 0] }}>
        <DeviceStatus />{child}
      </View>
    </View>
    <Image source={stockPhone} accessible={false} contentFit="fill" style={{ position: 'absolute', top: 0, left: 0, width, height }} />
  </View>;
}
export function WelcomeScene({ page, phoneContent, card, shown, label, phoneLabel }: {
  page: number; phoneContent: ReactNode; card: ReactNode; shown: boolean; label?: string; phoneLabel?: string;
}) {
  const theme = useTheme();
  const { haven, color } = theme;
  const { width, fontScale } = useWindowDimensions();
  const factor = Math.min(1, width / haven.width);
  return <View accessible={Boolean(label)} accessibilityRole={label ? 'image' : undefined} accessibilityLabel={label} style={{ height: haven.sceneHeight * factor, width: haven.width * factor, alignSelf: 'center' }}>
    {phone(phoneContent, theme, factor, phoneLabel)}
    {fontScale >= haven.fontScaleLarge ? <LinearGradient colors={[color.havenBase + '00', color.havenBase]} pointerEvents="none" style={{ position: 'absolute',
      top: haven.fadeOffsets[page] * factor, left: 0, right: 0, height: haven.phoneFade * factor }} /> :
      <Image source={feet[page]} accessible={false} contentFit="fill" style={{ position: 'absolute', top: haven.fadeOffsets[page] * factor,
        left: 0, right: 0, height: haven.phoneFoot * factor }} />}
    <View accessibilityElementsHidden={Boolean(label)} importantForAccessibility={label ? 'no-hide-descendants' : 'auto'} style={{ position: 'absolute', top: haven.glassOffsets[page] * factor, left: haven.glassInset * factor, right: haven.glassInset * factor }}>
      <Reveal shown={shown}>
        <ThemeScope mode={page === 0 || theme.dark ? 'dark' : 'light'}>
          <GlassSurface variant="welcome" radius={radii[page]}><View style={{ minHeight: haven.glassHeights[page] * factor, justifyContent: 'center', paddingHorizontal: theme.space.s16 }}>
            {card}
          </View></GlassSurface>
        </ThemeScope>
      </Reveal>
    </View>
  </View>;
}
export function WelcomeRegion({ text }: { text: string }) {
  return <Stack direction="row" gap="s8" padY="s16" align="center"><Icon name="pin" /><Stack fill><AppText>{text}</AppText></Stack><Icon name="chevron-right" /></Stack>;
}
