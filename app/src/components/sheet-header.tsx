import { AppText } from '@/primitives/app-text';
import { Button } from '@/primitives/button';
import { Icon } from '@/primitives/icon';
import { Press } from '@/primitives/press';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';
import { TextScaleContext, displayHeadingScale } from '@/primitives/parts/text-scale-context';
import { useTheme } from '@/theme/use-theme';

export type SheetHeaderVariant = 'tall' | 'glass';

export type SheetHeaderProps = {
  title: string;
  capDisplayTitle?: boolean;
  leadIcon?: 'close' | 'chevron-left';
  closeLabel: string;
  onClose?: () => void;
  commitLabel?: string;
  onCommit?: () => void;
  commitDisabled?: boolean;
  commitBusy?: boolean;
  rightActionLabel?: string;
  onRightAction?: () => void;
  variant?: SheetHeaderVariant;
};

export function SheetHeader({
  title,
  capDisplayTitle,
  leadIcon = 'close',
  closeLabel,
  onClose,
  commitLabel,
  onCommit,
  commitDisabled,
  commitBusy,
  rightActionLabel,
  onRightAction,
  variant = 'tall',
}: SheetHeaderProps) {
  const theme = useTheme();
  const closeTap = useTappable({ label: closeLabel, onPress: onClose });

  return (
    <Stack direction="row" align="center" gap="item">
      <RaisedSurface
        side={theme.size.roundButton}
        radius={theme.radius.circle}
        backgroundColor={theme.color.sheetClose}
        focusOutline={closeTap.focusStyle}
        animated={closeTap.animatedStyle}
        pressableStyle={{ alignItems: 'center', justifyContent: 'center' }}
        pressableProps={closeTap.pressableProps}
      >
        <Icon name={leadIcon} size="icon" tone="text" />
      </RaisedSurface>
      <Stack fill>
        <TextScaleContext.Provider value={capDisplayTitle ? displayHeadingScale : {}}><AppText type={variant === 'glass' ? 'body' : 'section'} tone="text">{title}</AppText></TextScaleContext.Provider>
      </Stack>
      {commitLabel ? (
        <Button
          label={commitLabel}
          variant="main"
          onPress={onCommit}
          disabled={commitDisabled}
          busy={commitBusy}
          fullWidth={false}
        />
      ) : null}
      {!commitLabel && rightActionLabel ? (
        <Press label={rightActionLabel} role="button" onPress={onRightAction}>
          <AppText type="label" tone="text" underline>{rightActionLabel}</AppText>
        </Press>
      ) : null}
    </Stack>
  );
}
