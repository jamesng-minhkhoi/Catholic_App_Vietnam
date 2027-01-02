import { PreviewMonth } from '@/primitives/parts/welcome-calendar';
import { FoldCalendar, type DragGuard } from '@/primitives/parts/fold-calendar';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { AppText } from '@/primitives/app-text';
import { DayCell } from '@/components/day-cell';
import { GrabHandle } from '@/primitives/grab-handle';
import { RoundButton } from '@/primitives/round-button';
import { Press } from '@/primitives/press';
import { Icon } from '@/primitives/icon';
import { Stack } from '@/primitives/stack';

export type MonthGridDay = {
  key: string;
  day: number;
  label: string;
  today?: boolean;
  chosen?: boolean;
  greatFeast?: boolean;
  otherMonth?: boolean;
};

export type MonthGridProps = {
  preview?: boolean;
  monthLabel: string;
  yearLabel: string;
  onPick?: () => void;
  pickLabel?: string;
  weekdays: readonly string[];
  weeks: readonly (readonly (MonthGridDay | null)[])[];
  onChooseDay: (key: string) => void;
  previousLabel: string;
  nextLabel: string;
  onPrevious?: () => void;
  onNext?: () => void;
  atFirst?: boolean;
  atLast?: boolean;
  folded?: boolean;
  foldLabel?: string;
  onToggleFold?: () => void;
};

function renderDay(day: MonthGridDay | null, onChooseDay: (key: string) => void, preview?: boolean) {
  if (!day) return null;
  return (
    <DayCell
      preview={preview} day={day.day}
      label={day.label}
      today={day.today}
      chosen={day.chosen}
      greatFeast={day.greatFeast}
      otherMonth={day.otherMonth}
      onPress={() => onChooseDay(day.key)}
    />
  );
}

function renderWeek(days: readonly (MonthGridDay | null)[], onChooseDay: (key: string) => void, index: number, preview?: boolean) {
  return (
    <Stack key={index} direction="row" align="center" justify="space-between">
      {days.map((day, dayIndex) => (
        <Stack key={day ? day.key : `empty-${dayIndex}`} fill align="center">
          {renderDay(day, onChooseDay, preview)}
        </Stack>
      ))}
    </Stack>
  );
}

function monthHeading(props: MonthGridProps, large: boolean) {
  const type = props.preview ? 'havenMonth' : 'title';
  const text = <AppText type={type}>
    <AppText type={type}>{props.monthLabel}</AppText>{' '}
    <AppText type={type} tone="textLargeGrey">{props.yearLabel}</AppText>
  </AppText>;
  const constrained = large && Boolean(props.onPick);
  const title = (
    <Stack direction="row" align="center" gap="s4" wrap={large && !constrained}>
      {constrained ? <Stack fill>{text}</Stack> : text}
      {props.onPick && <Icon name="chevron-right" down size="iconClear" tone="textQuiet" />}
    </Stack>
  );
  return (
    <Stack fill={!large} align={constrained ? 'stretch' : 'flex-start'}>
      {props.onPick ? (
        <Press label={props.pickLabel ?? props.monthLabel} onPress={props.onPick}>{title}</Press>
      ) : title}
    </Stack>
  );
}
function renderWeekdays(weekdays: readonly string[], large: boolean) {
  return (
    <Stack direction="row" align="center">
      {weekdays.map((weekday, index) => (
        <Stack key={index} fill align="center">
          <AppText type="small" fitNumber={large} tone="textQuiet" align="center">{weekday}</AppText>
        </Stack>
      ))}
    </Stack>
  );
}
/** Folded, the month keeps the week being looked at: the chosen day, else today, else the first week. */
function foldedWeek(weeks: MonthGridProps['weeks']) {
  const chosen = weeks.find((week) => week.some((day) => day?.chosen));
  const today = weeks.find((week) => week.some((day) => day?.today));
  const week = chosen ?? today ?? weeks[0];
  return week ? [week] : [];
}

export function MonthGrid(props: MonthGridProps) {
  const large = useLargeText();
  const kept = foldedWeek(props.weeks)[0];
  const { onToggleFold, foldLabel } = props;
  if (props.preview) return (
    <PreviewMonth heading={monthHeading(props, large)}>
      {renderWeekdays(props.weekdays, large)}
      {props.weeks.map((week, index) => renderWeek(week, props.onChooseDay, index, true))}
    </PreviewMonth>
  );
  const handle = onToggleFold || foldLabel ? (guard: DragGuard) => (
    <Stack align="center">
      <GrabHandle variant="calendar" label={foldLabel} onPress={onToggleFold && (() => guard(onToggleFold))} />
    </Stack>
  ) : undefined;
  const chooseWith = (guard: DragGuard) => (key: string) => guard(() => props.onChooseDay(key));

  return (
    <FoldCalendar folded={props.folded} toggle={onToggleFold} handle={handle} count={props.weeks.length}
      kept={kept ? props.weeks.indexOf(kept) : -1}
      weeks={(guard) => props.weeks.map((week, index) => renderWeek(week, chooseWith(guard), index))}>
      <Stack gap="row">
        <Stack direction={large ? "column" : "row"} align={large ? "stretch" : "center"} justify="space-between" gap={large ? "item" : undefined}>
          {monthHeading(props, large)}
          <Stack direction="row" align="center" gap="s8">
            <RoundButton
              label={props.previousLabel}
              icon="chevron-left"
              disabled={props.atFirst} onPress={props.onPrevious}
            />
            <RoundButton
              label={props.nextLabel}
              icon="chevron-right"
              disabled={props.atLast} onPress={props.onNext}
            />
          </Stack>
        </Stack>
        {renderWeekdays(props.weekdays, large)}
      </Stack>
    </FoldCalendar>
  );
}
