import type { PictureSource } from '@/primitives/avatar';
import { AppText } from '@/primitives/app-text';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { SoftEdge } from '@/primitives/soft-edge';
import { Stack } from '@/primitives/stack';
import { PhotoFill } from '@/primitives/parts/photo-fill';
import { useTheme } from '@/theme/use-theme';

export type FeastCardProps = {
  title: string;
  subtitle?: string;
  source?: PictureSource;
  label: string;
  onPress?: () => void;
};

export function FeastCard({ title, subtitle, source, label, onPress }: FeastCardProps) {
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({ label, onPress });

  return (
    <RaisedSurface
      radius={theme.radius.photo}
      backgroundColor={theme.color.photoBackdrop}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={{
        width: theme.size.feastCardWidth,
        maxWidth: '100%',
        minHeight: theme.size.feastCard,
        justifyContent: 'flex-end',
      }}
      pressableProps={onPress ? pressableProps : { accessible: false, pointerEvents: 'none' }}
    >
      <PhotoFill source={source} />
      <SoftEdge variant="feastCard" placement="bottom" />
      <Stack pad="s16" gap="pairTight">
        <AppText type="cardTitle" tone="onPhoto">{title}</AppText>
        {subtitle ? <AppText type="label" tone="onPhotoSubtitle">{subtitle}</AppText> : null}
      </Stack>
    </RaisedSurface>
  );
}
