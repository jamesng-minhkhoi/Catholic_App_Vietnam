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

function renderMapCardContent({ name, address, time, timeLabel, noTimeLabel, soonest, large }: Pick<MapCardProps,
  'name' | 'address' | 'time' | 'timeLabel' | 'noTimeLabel' | 'soonest'> & { large: boolean }) {
  return <LabelValue value={time ?
    <Stack align={large ? 'stretch' : 'flex-end'} gap="pairTight">
      <AppText type="cardTitle" tone={soonest ? 'red' : 'textOnGlass'}>{time}</AppText>
      {timeLabel && <AppText type="label" tone="textQuietOnGlass">{timeLabel}</AppText>}
    </Stack> : undefined}>
    <AppText type="cardTitle" tone="textOnGlass">{name}</AppText>
    <AppText type="label" tone="textQuietOnGlass">{address}</AppText>
    {!time && noTimeLabel && <AppText type="label" tone="textQuietOnGlass">{noTimeLabel}</AppText>}
  </LabelValue>;
}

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
          flexDirection: large ? 'column' : 'row',
          alignItems: large ? 'stretch' : 'center',
          gap: theme.gap.row,
          padding: theme.space.s16,
        }}
        pressableProps={pressableProps}
      >
        <Thumb source={photo} label={photoLabel} />
        {renderMapCardContent({ name, address, time, timeLabel, noTimeLabel, soonest, large })}
      </RaisedSurface>
    </GlassSurface>
  );
}
