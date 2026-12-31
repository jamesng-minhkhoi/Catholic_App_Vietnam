import { Box } from '@/primitives/parts/box';
import { AppText } from '@/primitives/app-text';

export type MonthBreakProps = {
  title: string;
  variant?: 'agenda' | 'section';
};

export function MonthBreak({ title, variant = 'agenda' }: MonthBreakProps) {
  const agenda = variant === 'agenda';

  return (
    <Box direction="row" padY="s12">
      {agenda ? <Box width="timelineRail" /> : null}
      {agenda ? <Box width="timelineGap" /> : null}
      <Box fill>
        <AppText type={agenda ? 'label' : 'section'} tone={agenda ? 'textQuiet' : 'text'}>
          {title}
        </AppText>
    </Box>
    </Box>
  );
}
