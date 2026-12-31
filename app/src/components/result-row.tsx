import { LabelValue } from '@/primitives/parts/label-value';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { AppText } from '@/primitives/app-text';
import { Avatar, type PictureSource } from '@/primitives/avatar';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { spoken } from '@/primitives/parts/spoken';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';
import { useTheme } from '@/theme/use-theme';

export type ResultRowProps = {
  name: string;
  address: string;
  time?: string;
  timeLabel?: string;
  noTimeLabel?: string;
  photo?: PictureSource;
  photoLabel?: string;
  spokenLabel?: string;
  divider?: boolean;
  soonest?: boolean;
  onPress?: () => void;
};

export function ResultRow({
  name,
  address,
  time,
  timeLabel,
  noTimeLabel,
  photo,
  photoLabel,
  spokenLabel,
  divider,
  soonest,
  onPress,
}: ResultRowProps) {
  const large = useLargeText();
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label: spokenLabel ?? spoken(name, address, time ? spoken(timeLabel, time) : noTimeLabel),
    onPress,
  });

  return (
    <RaisedSurface
      radius={0}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={{
        minHeight: theme.size.rowResultMin,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.gap.item,
        paddingVertical: theme.space.s8,
        borderBottomWidth: divider ? 1 : 0,
        borderBottomColor: theme.color.divider,
      }}
      pressableProps={pressableProps}
    >
      <Avatar source={photo} size="avatar" label={photoLabel} />
      <LabelValue value={
        <Stack align={large ? "stretch" : "flex-end"} gap="pairTight">
          {time ? (
            <AppText type="body" tone={soonest ? 'red' : 'text'}>{time}</AppText>
          ) : (
            <AppText type="body" tone="textQuiet">{noTimeLabel}</AppText>
          )}
          {time && timeLabel ? (
            <AppText type="label" tone="textQuiet">{timeLabel}</AppText>
          ) : null}
        </Stack>
      }>
        <AppText type="body" tone="text">{name}</AppText>
        <AppText type="label" tone="textQuiet">{address}</AppText>
      </LabelValue>
    </RaisedSurface>
  );
}
