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
  preview?: boolean;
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

function rowLook(preview: boolean | undefined, theme: ReturnType<typeof useTheme>) {
  return preview
    ? { meta: 'small', time: 'havenTime', avatar: 'havenAvatar', height: theme.haven.row, gap: theme.gap.searchIcon } as const
    : { meta: 'label', time: 'body', avatar: 'avatar', height: theme.size.rowResultMin, gap: theme.gap.item } as const;
}

export function ResultRow({
  name, preview,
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

  const look = rowLook(preview, theme);
  return (
    <RaisedSurface
      radius={0}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={{
        minHeight: look.height,
        flexDirection: 'row',
        alignItems: 'center',
        gap: look.gap,
        paddingVertical: theme.space.s8,
        borderBottomWidth: divider ? 1 : 0,
        borderBottomColor: theme.color.divider,
      }}
      pressableProps={pressableProps}
    >
      <Avatar source={photo} size={look.avatar} label={photoLabel} />
      <LabelValue value={
        <Stack align={large ? "stretch" : "flex-end"} gap="pairTight">
          {time ? (
            <AppText type={look.time} tone={soonest ? 'red' : 'text'}>{time}</AppText>
          ) : (
            <AppText type="body" tone="textQuiet">{noTimeLabel}</AppText>
          )}
          {time && timeLabel ? (
            <AppText type={look.meta} tone="textQuiet">{timeLabel}</AppText>
          ) : null}
        </Stack>
      }>
        <AppText type="body" tone="text">{name}</AppText>
        <AppText type={look.meta} tone="textQuiet">{address}</AppText>
      </LabelValue>
    </RaisedSurface>
  );
}
