import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { SmallText } from './small-text';

export type SectionHeadingProps = {
  title: string;
  count?: string;
  caption?: string;
  variant?: 'large' | 'caption';
  onGlass?: boolean;
  flush?: boolean;
};

export function SectionHeading({
  title,
  count,
  caption,
  variant = 'large',
  onGlass,
  flush,
}: SectionHeadingProps) {
  const theme = useTheme();
  const quietTone = onGlass ? 'textQuietOnGlass' : 'textQuiet';
  const sidePad = flush ? 0 : theme.space.s4;

  if (variant === 'caption') {
    return (
      <View style={[styles.wrap, { paddingHorizontal: sidePad }]}>
        <AppText type="label" tone={quietTone}>{caption ?? title}</AppText>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, styles.row, { paddingHorizontal: sidePad, gap: theme.gap.pairTight }]}>
      <AppText type="section" tone={onGlass ? 'textOnGlass' : 'text'}>{title}</AppText>
      {count ? <SmallText size="label" raised tone={quietTone}>{count}</SmallText> : null}
      {caption ? <AppText type="label" tone={quietTone}>{caption}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  row: { flexDirection: 'row', alignItems: 'flex-start', flexWrap: 'wrap' },
});
