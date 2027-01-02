import { AppText } from '@/primitives/app-text';
import { Button, type ButtonVariant } from '@/primitives/button';
import { Icon, type IconName } from '@/primitives/icon';
import { Box } from '@/primitives/parts/box';
import { Stack } from '@/primitives/stack';

export type EmptyProps = {
  icon: IconName;
  title: string;
  detail?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionVariant?: ButtonVariant;
  secondaryLabel?: string;
  onSecondary?: () => void;
  secondaryFirst?: boolean;
};

export function Empty({
  icon,
  title,
  detail,
  actionLabel,
  onAction,
  actionVariant = 'main',
  secondaryLabel,
  onSecondary,
  secondaryFirst,
}: EmptyProps) {
  return (
    <Stack gap="s20" align="stretch">
      <Box
        width="emptyCircle"
        height="emptyCircle"
        radius="circle"
        background="group"
        align="center"
        justify="center"
      >
        <Icon name={icon} size="iconEmpty" tone="textLargeGrey" />
      </Box>
      <Stack gap="pairTight">
        <AppText type="name" tone="text" role="header">{title}</AppText>
        {detail ? <AppText type="name" tone="textQuiet">{detail}</AppText> : null}
      </Stack>
      <Stack gap="groupTight">
        {secondaryFirst && secondaryLabel ? (
          <Button label={secondaryLabel} variant="text" onPress={onSecondary} />
        ) : null}
        {actionLabel ? (
          <Button label={actionLabel} variant={actionVariant} onPress={onAction} />
        ) : null}
        {!secondaryFirst && secondaryLabel ? (
          <Button label={secondaryLabel} variant="text" onPress={onSecondary} />
        ) : null}
      </Stack>
    </Stack>
  );
}
