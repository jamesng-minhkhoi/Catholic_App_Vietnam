import { LabelValue } from '@/primitives/parts/label-value';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { AppText } from '@/primitives/app-text';
import type { PictureSource } from '@/primitives/avatar';
import { GlassSurface } from '@/primitives/glass-surface';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { spoken } from '@/primitives/parts/spoken';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';
import { Thumb } from '@/primitives/thumb';
import { useTheme } from '@/theme/use-theme';

export type MapCardProps = {
  name: string;
  address: string;
  time?: string;
  timeLabel?: string;
  noTimeLabel?: string;
  photo?: PictureSource;
  photoLabel?: string;
  spokenLabel?: string;
  visible?: boolean;
  soonest?: boolean;
  onPress?: () => void;
};

export function MapCard({
  name,
  address,
  time,
  timeLabel,
  noTimeLabel,
  photo,
  photoLabel,
  spokenLabel,
  visible,
  soonest,
  onPress,
}: MapCardProps) {
  const large = useLargeText();
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label: spokenLabel ?? spoken(name, address, time ? spoken(timeLabel, time) : noTimeLabel),
    onPress,
  });

  if (visible === false) return null;

  return (
    <GlassSurface variant="mapCard">
      <RaisedSurface
        radius={theme.radius.group}
        focusOutline={focusStyle}
        animated={animatedStyle}
        pressableStyle={{
          minHeight: theme.size.mapCardMin,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.gap.row,
          padding: theme.space.s16,
        }}
        pressableProps={pressableProps}
      >
        <Thumb source={photo} label={photoLabel} />
        <LabelValue value={
          <Stack align={large ? "stretch" : "flex-end"} gap="pairTight">
            {time ? (
              <AppText type="cardTitle" tone={soonest ? 'red' : 'textOnGlass'}>{time}</AppText>
            ) : (
              <AppText type="body" tone="textQuietOnGlass">{noTimeLabel}</AppText>
            )}
            {time && timeLabel ? (
              <AppText type="label" tone="textQuietOnGlass">{timeLabel}</AppText>
            ) : null}
          </Stack>
        }>
          <AppText type="cardTitle" tone="textOnGlass">{name}</AppText>
          <AppText type="label" tone="textQuietOnGlass">{address}</AppText>
        </LabelValue>
      </RaisedSurface>
    </GlassSurface>
  );
}
