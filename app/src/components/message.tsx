import { MessageMotion } from '@/primitives/parts/message-motion';
import { useLargeText } from '@/primitives/parts/use-large-text';

import { AppText } from '@/primitives/app-text';
import { Press } from '@/primitives/press';
import { Box } from '@/primitives/parts/box';

export type MessageProps = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  visible?: boolean;
};

export function Message({ message, actionLabel, onAction, onDismiss, visible = true }: MessageProps) {
  const large = useLargeText();
  if (!visible) return null;

  return (
    <MessageMotion key={message} onDismiss={onDismiss}>
      <Box
        padY={large ? 's16' : undefined} direction={large ? 'column' : 'row'} align={large ? 'flex-start' : 'center'}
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
    </MessageMotion>
  );
}
