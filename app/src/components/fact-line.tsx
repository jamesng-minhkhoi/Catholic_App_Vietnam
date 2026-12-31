import type { ReactNode } from 'react';

import { AppText } from '@/primitives/app-text';
import { Icon, type IconName } from '@/primitives/icon';
import { Box } from '@/primitives/parts/box';
import { Press } from '@/primitives/press';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { useTheme } from '@/theme/use-theme';

export type FactLineItem = {
  label: string;
  value: string;
};

export type FactLineProps = {
  icon: IconName;
  value?: string;
  lines?: readonly FactLineItem[];
  actionLabel?: string;
  onAction?: () => void;
  onPress?: () => void;
  showChevron?: boolean;
  spokenLabel?: string;
};

function contentFor(props: FactLineProps, value?: string): ReactNode {
  const { icon, lines, actionLabel, onAction, showChevron } = props;
  const hasLines = Boolean(lines && lines.length > 0);
  return (
    <>
      <Icon name={icon} size="icon" tone="textQuiet" />
      {hasLines && lines ? (
        <Box fill direction="column" gap="pairTight">
          {lines.map((line, index) => (
            <Box key={index} direction="row" align="center" justify="space-between" gap="groupTight">
              <AppText type="body" tone="textQuiet">{line.label}</AppText>
              <AppText type="body" tone="text">{line.value}</AppText>
            </Box>
          ))}
        </Box>
      ) : (
        <Box fill justify="center">
          <AppText type="body" tone="text">{value}</AppText>
        </Box>
      )}
      {actionLabel ? (
        <Press label={actionLabel} onPress={onAction}>
          <AppText type="label" tone="text">{actionLabel}</AppText>
        </Press>
      ) : null}
      {!actionLabel && showChevron ? (
        <Icon name="chevron-right" size="iconChevron" tone="iconMuted" />
      ) : null}
    </>
  );
}

export function FactLine({ icon, value, lines, actionLabel, onAction, onPress, showChevron, spokenLabel }: FactLineProps) {
  const theme = useTheme();
  const tap = useTappable({ label: spokenLabel ?? value ?? '', onPress });

  if (!value && !(lines && lines.length > 0)) return null;

  const content = contentFor({ icon, value, lines, actionLabel, onAction, showChevron }, value);

  if (onPress) {
    return (
      <RaisedSurface
        radius={0}
        focusOutline={tap.focusStyle}
        animated={tap.animatedStyle}
        pressableStyle={{
          minHeight: theme.size.touchMin,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.gap.row,
          paddingVertical: theme.space.s8,
        }}
        pressableProps={tap.pressableProps}
      >
        {content}
      </RaisedSurface>
    );
  }

  return (
    <Box
      direction="row"
      align={lines?.length ? 'flex-start' : 'center'}
      gap="row"
      padY="s8"
      minHeight="touchMin"
    >
      {content}
    </Box>
  );
}
