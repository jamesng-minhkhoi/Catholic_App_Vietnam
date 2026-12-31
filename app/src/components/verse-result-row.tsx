import type { ReactNode } from 'react';

import { AppText } from '@/primitives/app-text';
import { Box } from '@/primitives/parts/box';
import { MarkedText } from '@/primitives/parts/marked-text';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { spoken } from '@/primitives/parts/spoken';
import { useTappable } from '@/primitives/parts/use-tappable';
import { useTheme } from '@/theme/use-theme';

export type VerseResultRowProps = {
  reference: string;
  snippet: string;
  /** The words searched for. */
  query?: string;
  spokenLabel?: string;
  onPress?: () => void;
  divider?: boolean;
};

function contentFor(props: VerseResultRowProps): ReactNode {
  return (
    <>
      <AppText type="body" tone="text">{props.reference}</AppText>
      <MarkedText
        text={props.snippet}
        query={props.query}
        type="body"
        tone="textQuiet"
      />
    </>
  );
}

export function VerseResultRow(props: VerseResultRowProps) {
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label: props.spokenLabel ?? spoken(props.reference, props.snippet),
    onPress: props.onPress,
  });

  if (!props.onPress) {
    return (
      <Box direction="column" gap="pairTight" padY="s12" minHeight="touchMin"
        border={props.divider === false ? 'none' : 'divider'}>
        {contentFor(props)}
      </Box>
    );
  }

  return (
    <RaisedSurface
      radius={0}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={{
        minHeight: theme.size.touchMin,
        gap: theme.gap.pairTight,
        paddingVertical: theme.space.s12,
        borderBottomWidth: props.divider === false ? 0 : 1,
        borderBottomColor: theme.color.divider,
      }}
      pressableProps={pressableProps}
    >
      {contentFor(props)}
    </RaisedSurface>
  );
}
