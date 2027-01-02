import type { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme/use-theme';
import { PhotoFill } from './photo-fill';
import { AppText } from '../app-text';
import { useLargeText } from './use-large-text';
import { displayHeadingScale, TextScaleContext } from './text-scale-context';
import header from '../../../assets/photos/approved-c4/header.json';

// Exact owner-approved X5 header source. Scale with phone width; allow extra room at large text.
export function FinderPhotoHeader({ title, children, focusTitle }: { title: string; children?: ReactNode; focusTitle?: boolean }) {
  const theme = useTheme();
  const large = useLargeText();
  const ratio = header.size[0] / header.size[1];
  return <><View style={{ marginHorizontal: -theme.size.sideMargin, aspectRatio: large ? undefined : ratio,
    minHeight: large ? header.size[1] : undefined, justifyContent: 'flex-end', paddingHorizontal: theme.space.s20,
    paddingBottom: large ? theme.space.s16 : header.titleBottom }}>
    <PhotoFill source={require('../../../assets/photos/approved-c4/h-dalat.jpg')} />
    <LinearGradient colors={header.colors as [string, string, ...string[]]}
      locations={header.locations as [number, number, ...number[]]} style={StyleSheet.absoluteFill} pointerEvents="none" />
    <TextScaleContext.Provider value={displayHeadingScale}><AppText type="title" tone="onPhoto" role="header" requestAccessibilityFocus={focusTitle}>{title}</AppText></TextScaleContext.Provider>
  </View>
  {children && <View style={{ marginTop: large ? 0 : -header.searchOverlap - theme.space.s4 }}>{children}</View>}
  </>;
}
