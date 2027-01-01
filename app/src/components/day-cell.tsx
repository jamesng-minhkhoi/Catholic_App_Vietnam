import { PreviewDay } from '@/primitives/parts/welcome-calendar';
import { dayHeight } from '@/primitives/parts/day-height';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { Box } from '@/primitives/parts/box';
import { useTheme, type ColorName } from '@/theme/use-theme';

import { AppText } from '@/primitives/app-text';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';

export type DayCellProps = {
  preview?: boolean;
  day: number | string;
  label: string;
  onPress?: () => void;
  today?: boolean;
  chosen?: boolean;
  current?: boolean;
  greatFeast?: boolean;
  otherMonth?: boolean;
  picker?: boolean;
  chapter?: boolean;
  disabled?: boolean;
};

function toneFor(chosen?: boolean, today?: boolean, otherMonth?: boolean, current?: boolean): ColorName {
  if (current) return 'text';
  if (today) return 'onRed';
  if (chosen) return 'dayChosenText';
  if (otherMonth) return 'dayOtherMonth';
  return 'text';
}

function showsTodayCircle(today?: boolean, chosen?: boolean, current?: boolean) {
  return today && chosen !== false && !current;
}

function backgroundFor(chosen?: boolean, current?: boolean): ColorName | undefined {
  if (current) return 'chapterCurrent';
  if (chosen) return 'dayChosenBg';
  return undefined;
}

type CellSizes = { side: 'chapterCell' | 'dayCellHeight'; circle: 'chapterCell' | 'dayCirclePicker' | 'dayCircle' };

/** Large text gets the biggest round cell, which still fits seven across. The number shrinks to stay whole. */
function sizesFor(large: boolean, chapter?: boolean, picker?: boolean): CellSizes {
  if (large || chapter) return { side: 'chapterCell', circle: 'chapterCell' };
  return { side: 'dayCellHeight', circle: picker ? 'dayCirclePicker' : 'dayCircle' };
}

function dotLayout(large: boolean, picker?: boolean) {
  return large || picker ? { gap: 'pairTight' as const } : { overlap: true };
}

function previewTone(chosen?: boolean, otherMonth?: boolean): ColorName {
  if (chosen) return 'onRed';
  return otherMonth ? 'textLargeGrey' : 'text';
}

export function DayCell({
  day, preview,
  label,
  onPress,
  today,
  chosen,
  current,
  greatFeast,
  otherMonth,
  picker,
  chapter,
  disabled,
}: DayCellProps) {
  const large = useLargeText();
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label,
    disabled,
    selected: current ?? chosen,
    scale: 'round',
    onPress,
  });
  if (preview) return (
    <PreviewDay chosen={chosen}>
      <AppText fitNumber tone={previewTone(chosen, otherMonth)}>{day}</AppText>
    </PreviewDay>
  );
  const plainToday = today && chosen === false;
  const dot = dotLayout(large, picker);
  const { side, circle } = sizesFor(large, chapter, picker);

  return (
    <RaisedSurface
      side={theme.size[side]}
      height={chapter ? undefined : dayHeight(large, picker)}
      radius={theme.radius.circle}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={{ alignItems: 'center', justifyContent: 'center' }}
      pressableProps={pressableProps}
    >
      <Stack direction="column" align="center" gap={dot.gap}>
        <Box width={circle} height={circle} radius="circle" align="center" justify="center"
          background={showsTodayCircle(today, chosen, current) ? 'red' : backgroundFor(chosen, current)}>
          <AppText fitNumber={large} type={chapter ? 'section' : 'calendarDay'}
            tone={plainToday ? 'red' : toneFor(chosen, today, otherMonth, current)} align="center">
            {day}
          </AppText>
        </Box>
        {!chapter ? (
          <Box overlapFeastDot={dot.overlap} width="feastDot" height="feastDot" radius="circle" background={greatFeast ? "text" : undefined} />
        ) : null}
      </Stack>
    </RaisedSurface>
  );
}
