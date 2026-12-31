import { Box } from '@/primitives/parts/box';
import { AppText } from '@/primitives/app-text';
import { Icon } from '@/primitives/icon';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';
import { ThemeScope, useTheme } from '@/theme/use-theme';

export type HeroContinueRowProps = {
  label: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  hidden?: boolean;
};

export function HeroContinueRow({ label, title, subtitle, onPress, hidden }: HeroContinueRowProps) {
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({ label, onPress });

  if (hidden) return null;

  return (
    <RaisedSurface
      radius={0}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={{
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.gap.item,
        minHeight: theme.size.touchMin,
      }}
      pressableProps={pressableProps}
    >
      <Stack fill direction="column" gap="pairTight">
        <AppText type="name" tone="onPhoto">{title}</AppText>
        {subtitle ? <AppText type="label" tone="onPhotoSubtitle">{subtitle}</AppText> : null}
      </Stack>
      <ThemeScope mode="light">
        <Box width="roundButton" height="roundButton" radius="circle" background="onPhoto" align="center" justify="center">
          <Icon name="chevron-right" size="icon" tone="text" />
        </Box>
      </ThemeScope>
    </RaisedSurface>
  );
}
