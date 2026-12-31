
import { AppText } from '@/primitives/app-text';
import { Press } from '@/primitives/press';
import { Box } from '@/primitives/parts/box';

export type MessageProps = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  visible?: boolean;
};

export function Message({ message, actionLabel, onAction, visible = true }: MessageProps) {
  if (!visible) return null;

  return (
    <Box
      direction="row"
      align="center"
      justify="space-between"
      gap="item"
      minHeight="messageHeight"
      padX="buttonHorizontal"
      radius="pill"
      background="messageBg"
    >
      <AppText type="label" tone="messageText">{message}</AppText>
      {actionLabel ? (
        <Press label={actionLabel} onPress={onAction}>
          <AppText type="label" tone="messageText">{actionLabel}</AppText>
        </Press>
      ) : null}
    </Box>
  );
}
