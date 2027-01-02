import type { ReactNode } from 'react';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { AppText } from '@/primitives/app-text';
import { Button } from '@/primitives/button';
import { Box } from '@/primitives/parts/box';
import { ProgressBar } from '@/primitives/progress-bar';
import { Stack } from '@/primitives/stack';
import { ThemeScope } from '@/theme/use-theme';

export type NightPrayerFooterProps = {
  readAloudPlayer?: ReactNode;
  mode?: 'dark' | 'light';
  stepTitle: string;
  stepCounter: string;
  total: number;
  current: number;
  nextLabel: string;
  onNext: () => void;
  busy?: boolean;
  busyLabel?: string;
};

function renderSegments(total: number, current: number) {
  return Array.from({ length: total }, (_, index) => (
    <Stack key={index} fill>
      <ProgressBar value={index < current ? 100 : 0} />
    </Stack>
  ));
}

export function NightPrayerFooter({
  readAloudPlayer, mode = 'dark',
  stepTitle,
  stepCounter,
  total,
  current,
  nextLabel,
  onNext,
  busy,
  busyLabel,
}: NightPrayerFooterProps) {
  const large = useLargeText();
  if (readAloudPlayer) return <ThemeScope mode={mode}>{readAloudPlayer}</ThemeScope>;
  return (
    <ThemeScope mode={mode}>
      <Box
        background="group"
        radiusTop="nightFooter"
        minHeight="nightFooter"
        padX="s24"
        padY="s20"
        gap="s16"
        justify="space-between"
      >
        <Stack direction="row" gap="rowAccessory">{renderSegments(total, current)}</Stack>
        <Stack direction={large ? "column" : "row"} align={large ? "stretch" : "center"} justify="space-between" gap="item">
          <Stack fill={!large} direction="column" gap="pairTight">
            <AppText type="section" tone="text">{stepTitle}</AppText>
            <AppText type="label" tone="textQuiet">{stepCounter}</AppText>
          </Stack>
          <Button
            label={nextLabel}
            variant={mode === 'dark' ? 'onBlack' : 'main'}
            fullWidth={false}
            busy={busy}
            busyLabel={busyLabel}
            onPress={onNext}
          />
        </Stack>
      </Box>
    </ThemeScope>
  );
}
