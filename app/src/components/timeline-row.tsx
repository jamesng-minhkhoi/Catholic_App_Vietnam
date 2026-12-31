import { Box } from '@/primitives/parts/box';
import { RailLine } from '@/primitives/parts/rail-line';
import type { ReactNode } from 'react';

import type { PictureSource } from '@/primitives/avatar';
import { AppText } from '@/primitives/app-text';
import { Icon } from '@/primitives/icon';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';
import { Thumb } from '@/primitives/thumb';
import { TodayMark } from '@/primitives/today-mark';
import { useTheme } from '@/theme/use-theme';

export type TimelineRowProps = {
  weekday: string;
  day: number | string;
  label: string;
  today?: boolean;
  last?: boolean;
  title?: string;
  subtitle?: string;
  thumb?: PictureSource;
  thumbLabel?: string;
  missingText?: string;
  chevron?: boolean;
  onPress?: () => void;
  children?: ReactNode;
};

function renderRail(props: TimelineRowProps) {
  return (
    <Box width="timelineRail" align="center" gap="pairTight">
      <AppText type="small" tone="textQuiet" align="center">{props.weekday}</AppText>
      {props.today ? (
        <TodayMark day={String(props.day)} />
      ) : (
        <AppText type="timelineDay" align="center">{String(props.day)}</AppText>
      )}
      {props.last ? null : <RailLine />}
    </Box>
  );
}

function renderBody(props: TimelineRowProps) {
  return (
    <Stack direction="row" align="center" gap="groupTight">
      {props.thumb ? <Thumb source={props.thumb} label={props.thumbLabel ?? props.title} variant="saint" /> : null}
      <Stack direction="column" gap="pairTight" fill>
        {props.title ? (
          <AppText type="body">{props.title}</AppText>
        ) : (
          <AppText type="body" tone="textQuiet">{props.missingText}</AppText>
        )}
        {props.subtitle ? <AppText type="label" tone="textQuiet">{props.subtitle}</AppText> : null}
      </Stack>
      {props.chevron ? <Icon name="chevron-right" size="iconChevron" tone="iconMuted" /> : null}
    </Stack>
  );
}

export function TimelineRow(props: TimelineRowProps) {
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label: props.label,
    onPress: props.onPress,
  });
  const rail = renderRail(props);

  if (props.children || !props.onPress) {
    return (
      <Stack direction="row" align="stretch" gap="groupTight">
        {rail}
        <Box fill padY="s8">{props.children ?? renderBody(props)}</Box>
      </Stack>
    );
  }

  return (
    <RaisedSurface
      radius={0}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={{
        width: '100%',
        flexDirection: 'row',
        alignItems: 'stretch',
        gap: theme.gap.groupTight,
      }}
      pressableProps={pressableProps}
    >
      {rail}
      <Box fill padY="s8">{renderBody(props)}</Box>
    </RaisedSurface>
  );
}
