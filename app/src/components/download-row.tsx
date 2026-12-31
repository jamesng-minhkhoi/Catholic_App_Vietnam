import { useLargeText } from '@/primitives/parts/use-large-text';
import { AppText } from '@/primitives/app-text';
import { Icon } from '@/primitives/icon';
import { Press } from '@/primitives/press';
import { ProgressBar } from '@/primitives/progress-bar';
import { RadioMark } from '@/primitives/radio-mark';
import { Box } from '@/primitives/parts/box';
import { Stack } from '@/primitives/stack';

export type DownloadState = 'done' | 'downloading' | 'waiting' | 'failed' | 'outdated';

export type DownloadRowProps = {
  title: string;
  detail?: string;
  state?: DownloadState;
  progress?: number;
  progressLabel?: string;
  stopLabel?: string;
  onStop?: () => void;
  retryLabel?: string;
  onRetry?: () => void;
  statusLabel?: string;
  divider?: boolean;
};

function accessoryFor(props: DownloadRowProps) {
  const { state = 'done', stopLabel, onStop, retryLabel, onRetry, statusLabel } = props;
  if (state === 'done') return <RadioMark done label={statusLabel} />;
  if (state === 'downloading') {
    return (
      <Press label={stopLabel ?? ''} onPress={onStop}>
        <Icon name="close" size="iconLarge" tone="text" />
      </Press>
    );
  }
  if (state === 'waiting') return <Icon name="clock" size="iconLarge" tone="textQuiet" />;
  if (state === 'failed' && retryLabel) {
    return (
      <Press label={retryLabel} onPress={onRetry}>
        <AppText type="body" tone="text">{retryLabel}</AppText>
      </Press>
    );
  }
  if (state === 'outdated') return <Icon name="info" size="iconLarge" tone="textQuiet" />;
  return null;
}

export function DownloadRow(props: DownloadRowProps) {
  const { title, detail, state = 'done', progress, progressLabel, divider } = props;
  const large = useLargeText();
  const active = state === 'downloading';

  return (
    <Box
      direction={large ? "column" : "row"} align={large ? "stretch" : "center"}
      gap="row"
      padY="s8"
      minHeight={active ? 'rowDownloadActiveMin' : 'rowTallMin'}
      border={divider ? 'divider' : 'none'}
    >
      <Stack fill={!large} gap="pairTight">
        <AppText type="body" tone="text">{title}</AppText>
        {detail ? <AppText type="label" tone="textQuiet">{detail}</AppText> : null}
        {active && progress !== undefined ? (
          <ProgressBar value={progress} label={progressLabel} />
        ) : null}
      </Stack>
      <Stack align={large ? "flex-start" : "flex-end"}>{accessoryFor(props)}</Stack>
    </Box>
  );
}
