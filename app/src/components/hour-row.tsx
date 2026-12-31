import { Box } from '@/primitives/parts/box';
import { RailLine } from '@/primitives/parts/rail-line';
import { AppText } from '@/primitives/app-text';
import { Icon } from '@/primitives/icon';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';
import { useTheme } from '@/theme/use-theme';

export type HourRowProps = {
  name: string;
  timeLabel: string;
  label: string;
  now?: boolean;
  onPress?: () => void;
  first?: boolean;
  last?: boolean;
  disabled?: boolean;
};

export function HourRow({ name, timeLabel, label, now, onPress, first, last, disabled }: HourRowProps) {
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({ label, disabled, onPress });
  const dot = now ? 'hourDotNow' : 'hourDot';

  return (
    <RaisedSurface
      radius={0}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={{
        width: '100%',
        flexDirection: 'row',
        alignItems: 'stretch',
        gap: theme.gap.row,
        minHeight: theme.size.rowHourMin,
      }}
      pressableProps={pressableProps}
    >
      <Box width="hourDotNow" align="center">
        <RailLine hidden={first} />
        <Box width={dot} height={dot} radius="circle" background={now ? 'red' : 'iconMuted'} />
        <RailLine hidden={last} />
      </Box>
      <Box fill direction="row" align="center" gap="row" padY="s16">
        <Stack fill><AppText type="body">{name}</AppText></Stack>
        {now ? <AppText type="body" tone="red">{timeLabel}</AppText> : (
          <AppText type="body" tone="textQuiet">{timeLabel}</AppText>
        )}
        <Icon name="chevron-right" size="iconChevron" tone="iconMuted" />
      </Box>
    </RaisedSurface>
  );
}
