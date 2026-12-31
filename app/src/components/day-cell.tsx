import { Box } from '@/primitives/parts/box';
import { useTheme, type ColorName } from '@/theme/use-theme';

import { AppText } from '@/primitives/app-text';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';

export type DayCellProps = {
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
  if (chosen) return 'dayChosenText';
  if (today) return 'onRed';
  if (otherMonth) return 'dayOtherMonth';
  return 'text';
}

function backgroundFor(chosen?: boolean, current?: boolean): ColorName | undefined {
  if (current) return 'chapterCurrent';
  if (chosen) return 'dayChosenBg';
  return undefined;
}

export function DayCell({
  day,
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
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label,
    disabled,
    selected: chosen,
    scale: 'round',
    onPress,
  });
  const side = chapter ? theme.size.chapterCell : theme.size.dayCellHeight;
  const circle = chapter ? 'chapterCell' : picker ? 'dayCirclePicker' : 'dayCircle';

  return (
    <RaisedSurface
      side={side}
      radius={theme.radius.circle}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={{ alignItems: 'center', justifyContent: 'center' }}
      pressableProps={pressableProps}
    >
      <Stack direction="column" align="center" gap="pairTight">
        <Box width={circle} height={circle} radius="circle" align="center" justify="center"
          background={today && !chosen && !current ? 'red' : backgroundFor(chosen, current)}>
          <AppText type={chapter ? 'section' : 'calendarDay'} tone={toneFor(chosen, today, otherMonth, current)} align="center">
            {day}
          </AppText>
        </Box>
        {greatFeast && !chapter ? (
          <Box width="feastDot" height="feastDot" radius="circle" background="text" />
        ) : null}
      </Stack>
    </RaisedSurface>
  );
}
