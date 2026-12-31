import { AppText } from '@/primitives/app-text';
import { Icon, type IconName } from '@/primitives/icon';
import { Box } from '@/primitives/parts/box';
import { FlagGlyph } from '@/primitives/parts/flag-glyph';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { spoken } from '@/primitives/parts/spoken';
import { useTappable } from '@/primitives/parts/use-tappable';
import { RadioMark } from '@/primitives/radio-mark';
import { Spinner } from '@/primitives/spinner';
import { Stack } from '@/primitives/stack';
import { Switch } from '@/primitives/switch';
import type { ColorName, Theme } from '@/theme/use-theme';
import { useTheme } from '@/theme/use-theme';

export type RowVariant = 'link' | 'value' | 'choice' | 'language' | 'switch';

export type RowProps = {
  variant?: RowVariant; label: string; detail?: string; value?: string;
  icon?: IconName; iconTone?: ColorName; flag?: string; chosen?: boolean;
  switchValue?: boolean; onSwitchChange?: (value: boolean) => void;
  loading?: boolean; disabled?: boolean; unavailableReason?: string;
  onPress?: () => void; showChevron?: boolean; spokenLabel?: string;
  divider?: boolean; onGlass?: boolean;
};

type Tap = ReturnType<typeof useTappable>;

function ignoreSwitch() {}

function roleFor(variant: RowVariant) {
  if (variant === 'switch') return 'switch' as const;
  if (variant === 'choice') return 'radio' as const;
  return 'button' as const;
}

function checkedFor(variant: RowVariant, chosen?: boolean, switchValue?: boolean) {
  if (variant === 'switch') return Boolean(switchValue);
  return variant === 'choice' ? Boolean(chosen) : undefined;
}

function styleFor(theme: Theme, detail: string | undefined, divider: boolean | undefined) {
  return {
    minHeight: detail ? theme.size.rowTallMin : theme.size.rowMin,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: theme.gap.row,
    paddingVertical: theme.space.s8,
    borderBottomWidth: divider ? 1 : 0,
    borderBottomColor: theme.color.divider,
  };
}

function pressableFor(tap: Tap, disabled: boolean | undefined, reason: string | undefined) {
  return { ...tap.pressableProps, accessibilityHint: disabled ? reason : undefined };
}

function switchFor(props: RowProps) {
  return () => props.onSwitchChange?.(!props.switchValue);
}

function switchAccessory(props: RowProps) {
  const onValueChange = props.onSwitchChange ?? ignoreSwitch;
  return (
    <Box accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Switch label={props.spokenLabel ?? props.label} value={Boolean(props.switchValue)}
        onValueChange={onValueChange} disabled={props.disabled} />
    </Box>
  );
}

function languageFlag(variant: RowVariant, flag?: string) {
  if (variant !== 'language' || !flag) return null;
  return <FlagGlyph flag={flag} />;
}

function accessoryFor(props: RowProps, quiet: ColorName, chevron: boolean) {
  const { variant = 'link', loading, chosen, value, flag } = props;
  if (loading) return <Spinner active />;
  if (variant === 'switch') return switchAccessory(props);
  if (variant === 'choice') return <RadioMark checked={Boolean(chosen)} />;
  return (
    <Stack direction="row" align="center" gap="rowAccessory">
      {languageFlag(variant, flag)}
      {value ? <AppText type="body" tone={quiet}>{value}</AppText> : null}
      {chevron ? <Icon name="chevron-right" size="iconChevron" tone="iconMuted" /> : null}
    </Stack>
  );
}

function contentFor(props: RowProps, quiet: ColorName, chevron: boolean) {
  const showFlagLeft = props.flag && props.variant !== 'language';
  return (
    <>
      {showFlagLeft ? <FlagGlyph flag={props.flag ?? ''} /> : null}
      {props.icon ? <Icon name={props.icon} size="iconLarge" tone={props.iconTone ?? 'textQuiet'} /> : null}
      <Stack fill gap="pairTight">
        <AppText type="body" tone="text">{props.label}</AppText>
        {props.detail ? <AppText type="label" tone={quiet}>{props.detail}</AppText> : null}
      </Stack>
      {accessoryFor(props, quiet, chevron)}
    </>
  );
}

function valueRow(props: RowProps, quiet: ColorName, chevron: boolean, label: string) {
  return (
    <Box direction="row" align="center" gap="row" padY="s8" accessible accessibilityLabel={label}
      minHeight={props.detail ? 'rowTallMin' : 'rowMin'} border={props.divider ? 'divider' : 'none'}>
      {contentFor(props, quiet, chevron)}
    </Box>
  );
}

function chevronFor(variant: RowVariant, showChevron?: boolean) {
  if (showChevron !== undefined) return showChevron;
  return variant === 'link' || variant === 'language';
}

export function Row(props: RowProps) {
  const { variant = 'link', detail, value, showChevron } = props;
  const theme = useTheme();
  const quiet: ColorName = props.onGlass ? 'textQuietOnGlass' : 'textQuiet';
  const tappable = variant !== 'value';
  const baseLabel = props.spokenLabel ?? spoken(props.label, value, detail);
  const tap = useTappable({
    label: baseLabel,
    role: roleFor(variant),
    disabled: props.disabled,
    checked: checkedFor(variant, props.chosen, props.switchValue),
    busy: props.loading,
    onPress: variant === 'switch' ? switchFor(props) : props.onPress,
  });
  const chevron = chevronFor(variant, showChevron);

  if (!tappable) {
    return valueRow(props, quiet, chevron, baseLabel);
  }

  return (
    <RaisedSurface
      radius={0}
      focusOutline={tap.focusStyle}
      animated={tap.animatedStyle}
      pressableStyle={styleFor(theme, detail, props.divider)}
      pressableProps={pressableFor(tap, props.disabled, props.unavailableReason)}
    >
      {contentFor(props, quiet, chevron)}
    </RaisedSurface>
  );
}
