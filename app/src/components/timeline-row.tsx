import { PreviewFeast } from '@/primitives/parts/welcome-calendar';
import { TimelineSubtitle, type VestmentVariant } from '@/primitives/parts/timeline-subtitle';
import { Box } from '@/primitives/parts/box';
import { RailLine } from '@/primitives/parts/rail-line';
import type { ReactNode } from 'react';

import type { PictureSource } from '@/primitives/avatar';
import { AppText } from '@/primitives/app-text';
import { Icon } from '@/primitives/icon';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';
import { FeastLandscape } from '@/primitives/parts/feast-landscape';
import { Thumb } from '@/primitives/thumb';
import { TodayMark } from '@/primitives/today-mark';
import { ThemeScope, useTheme } from '@/theme/use-theme';

export type TimelineRowProps = {
  preview?: boolean;
  agenda?: boolean;
  feastPhoto?: PictureSource;
  weekday: string;
  day: number | string;
  label: string;
  today?: boolean;
  last?: boolean;
  title?: string;
  subtitle?: string;
  vestmentVariant?: VestmentVariant;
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
      <TodayMark variant="weekday" day={props.weekday} />
      {props.today ? <ThemeScope mode="system"><TodayMark variant="today" day={String(props.day)} /></ThemeScope>
        : <TodayMark variant="day" day={String(props.day)} />}
      {props.last || props.agenda ? null : <RailLine />}
    </Box>
  );
}

function renderBody(props: TimelineRowProps) {
  const wideFeast = Boolean(props.agenda && props.feastPhoto);
  return (
    <Stack direction="row" align="center" gap="groupTight">
      {props.thumb ? <Thumb source={props.thumb} label={props.thumbLabel ?? props.title} variant="saint" /> : null}
      <Stack direction="column" gap="pairTight" fill>
        {props.title ? (
          <AppText type={wideFeast ? "section" : "body"}>{props.title}</AppText>
        ) : (
          <AppText type="body" tone="textQuiet">{props.missingText}</AppText>
        )}
        {props.subtitle ? <TimelineSubtitle vestmentVariant={props.vestmentVariant} text={props.subtitle} /> : null}
        {props.feastPhoto && <Stack padY="s8"><FeastLandscape source={props.feastPhoto} label={props.label} /></Stack>}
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
  if (props.preview) return <ThemeScope mode="dark"><PreviewFeast {...props} /></ThemeScope>;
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
        minHeight: props.missingText ? theme.size.rowMin : undefined,
        flexDirection: 'row',
        alignItems: 'stretch',
        gap: props.agenda ? theme.size.timelineGap : theme.gap.groupTight,
        borderBottomColor: props.agenda ? theme.color.divider : undefined,
        borderBottomWidth: props.agenda && !props.last ? 1 : undefined,
      }}
      pressableProps={pressableProps}
    >
      {rail}
      <Box fill padY="s8">{renderBody(props)}</Box>
    </RaisedSurface>
  );
}
