import { AppText } from '@/primitives/app-text';
import { Button } from '@/primitives/button';
import { Icon } from '@/primitives/icon';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';
import { TextScaleContext, displayHeadingScale } from '@/primitives/parts/text-scale-context';
import { useTheme } from '@/theme/use-theme';

export type SheetHeaderVariant = 'tall' | 'glass';

export type SheetHeaderProps = {
  title: string;
  capDisplayTitle?: boolean;
  closeLabel: string;
  onClose?: () => void;
  commitLabel?: string;
  onCommit?: () => void;
  commitDisabled?: boolean;
  commitBusy?: boolean;
  variant?: SheetHeaderVariant;
};

export function SheetHeader({
  title,
  capDisplayTitle,
  closeLabel,
  onClose,
  commitLabel,
  onCommit,
  commitDisabled,
  commitBusy,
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
        <Icon name="close" size="icon" tone="text" />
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
    </Stack>
  );
}
