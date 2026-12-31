import { useLargeText } from '@/primitives/parts/use-large-text';
import { Button } from '@/primitives/button';
import { Stack } from '@/primitives/stack';

export type ActionPairProps = {
  secondaryLabel: string;
  mainLabel: string;
  onSecondaryPress?: () => void;
  onMainPress?: () => void;
  secondaryDisabled?: boolean;
  mainDisabled?: boolean;
  mainBusy?: boolean;
  mainBusyLabel?: string;
  stacked?: boolean;
};

export function ActionPair({
  secondaryLabel,
  mainLabel,
  onSecondaryPress,
  onMainPress,
  secondaryDisabled,
  mainDisabled,
  mainBusy,
  mainBusyLabel,
  stacked,
}: ActionPairProps) {
  const vertical = useLargeText() || stacked;
  const secondary = (
    <Stack fill={!vertical}>
      <Button
        label={secondaryLabel}
        variant="second"
        disabled={secondaryDisabled}
        onPress={onSecondaryPress}
      />
    </Stack>
  );
  const main = (
    <Stack fill={!vertical}>
      <Button
        label={mainLabel}
        onPress={onMainPress}
        disabled={mainDisabled}
        busy={mainBusy}
        busyLabel={mainBusyLabel}
      />
    </Stack>
  );

  return (
    <Stack direction={vertical ? 'column' : 'row'} gap="groupTight">
      {vertical ? (
        <>
          {main}
          {secondary}
        </>
      ) : (
        <>
          {secondary}
          {main}
        </>
      )}
    </Stack>
  );
}
