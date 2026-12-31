import { TimelineSubtitle, type VestmentVariant } from '@/primitives/parts/timeline-subtitle';
import type { PictureSource } from '@/primitives/avatar';
import { AppText } from '@/primitives/app-text';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { SoftEdge } from '@/primitives/soft-edge';
import { Box } from '@/primitives/parts/box';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { PhotoFill } from '@/primitives/parts/photo-fill';
import { useTheme } from '@/theme/use-theme';

export type FeastCardProps = {
  title: string;
  subtitle?: string;
  vestmentVariant?: VestmentVariant;
  source?: PictureSource;
  label: string;
  onPress?: () => void;
};

export function FeastCard({ title, subtitle, vestmentVariant, source, label, onPress }: FeastCardProps) {
  const theme = useTheme();
  const large = useLargeText();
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
      <Box padX="s16" padY="s16" gap="pairTight" background={large ? 'factChipBg' : undefined}>
        <AppText type="cardTitle" tone="onPhoto">{title}</AppText>
        {subtitle ? <TimelineSubtitle text={subtitle} vestmentVariant={vestmentVariant} onPhoto /> : null}
      </Box>
    </RaisedSurface>
  );
}
