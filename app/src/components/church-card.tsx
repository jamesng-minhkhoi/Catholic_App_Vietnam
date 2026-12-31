import { AppText } from '@/primitives/app-text';
import { Avatar } from '@/primitives/avatar';
import { FactChip } from '@/primitives/fact-chip';
import { Box } from '@/primitives/parts/box';
import { Photo } from '@/primitives/photo';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { spoken } from '@/primitives/parts/spoken';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Skeleton } from '@/primitives/skeleton';
import { Stack } from '@/primitives/stack';
import type { PictureSource } from '@/primitives/avatar';
import type { Theme } from '@/theme/use-theme';
import { useTheme } from '@/theme/use-theme';

export type ChurchCardProps = {
  name: string;
  address: string;
  time?: string;
  timeLabel?: string;
  noTimeLabel?: string;
  distance?: string;
  photo?: PictureSource;
  photoLabel: string;
  avatar?: PictureSource;
  avatarLabel?: string;
  loading?: boolean;
  soonest?: boolean;
  spokenLabel?: string;
  onPress?: () => void;
};

function loadingContent() {
  return (
    <>
      <Skeleton shape="churchPhoto" active />
      <Stack direction="row" align="center" gap="item">
        <Skeleton shape="circle" active />
        <Stack fill gap="s8">
          <Skeleton shape="line" active />
          <Skeleton shape="line" active />
        </Stack>
      </Stack>
    </>
  );
}

function photoFrame(props: ChurchCardProps) {
  return (
    <Box radius="photo" height="churchPhotoHeight">
      <Photo source={props.photo} shape="photo" label={props.photoLabel} />
      {props.distance ? (
        <Box corner="bottomRight">
          <FactChip icon="directions" value={props.distance} />
        </Box>
      ) : null}
    </Box>
  );
}

function infoSection(theme: Theme, props: ChurchCardProps) {
  return (
    <Stack direction="row" align="center" gap="item">
      <Avatar source={props.avatar} size="avatar" label={props.avatarLabel} />
      <Stack fill gap="pairTight">
        <AppText type="cardTitle" tone="text">{props.name}</AppText>
        <AppText type="label" tone="textQuiet">{props.address}</AppText>
      </Stack>
      <Stack align="flex-end" gap="pairTight">
        {props.time ? (
          <AppText type="cardTitle" tone={props.soonest ? 'red' : 'text'}>{props.time}</AppText>
        ) : (
          <AppText type="body" tone="textQuiet">{props.noTimeLabel}</AppText>
        )}
        {props.time && props.timeLabel ? (
          <AppText type="label" tone="textQuiet">{props.timeLabel}</AppText>
        ) : null}
      </Stack>
    </Stack>
  );
}

export function ChurchCard(props: ChurchCardProps) {
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label: props.spokenLabel ?? spoken(
      props.name, props.address, props.distance,
      props.time ? spoken(props.timeLabel, props.time) : props.noTimeLabel,
    ),
    busy: props.loading,
    onPress: props.onPress,
  });

  return (
    <RaisedSurface
      radius={0}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={{ gap: theme.gap.item }}
      pressableProps={pressableProps}
    >
      {props.loading ? loadingContent() : photoFrame(props)}
      {props.loading ? null : infoSection(theme, props)}
    </RaisedSurface>
  );
}
