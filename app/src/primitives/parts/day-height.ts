import { tokens } from '@/theme/tokens.generated';

export function dayHeight(large: boolean, picker = false) {
  const circle = picker ? tokens.size.dayCirclePicker : tokens.size.dayCircle;
  return Math.max(tokens.size.dayCellHeight,
    (large ? tokens.size.chapterCell : circle) + tokens.gap.pairTight + tokens.size.feastDot);
}
