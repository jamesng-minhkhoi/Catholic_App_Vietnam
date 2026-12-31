import { StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';

import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

export type FactChipProps = {
  icon: IconName;
  value: string;
};

export function FactChip({ icon, value }: FactChipProps) {
  const theme = useTheme();

  return (
    <View
      accessible
      accessibilityLabel={value}
      style={[
        styles.chip,
        {
          minHeight: theme.size.factChip,
          borderRadius: theme.radius.pill,
          paddingLeft: theme.padding.chipEmojiLeft,
          paddingRight: theme.padding.chipEmojiRight,
          gap: theme.gap.rowAccessory,
        },
      ]}
    >
      <BlurView intensity={theme.blur.factChip} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.color.factChipBg }]} />
      <Icon name={icon} size="iconFactChip" tone="onPhoto" />
      <AppText type="label" tone="onPhoto">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
});
