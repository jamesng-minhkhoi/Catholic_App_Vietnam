import { StyleSheet, View } from 'react-native';

import { useTheme, type ColorName, type GradientValue, type Theme, type TypeName } from '@/theme/use-theme';

import { AppText } from './app-text';
import { ButtonContent } from './parts/button-content';
import { RaisedSurface } from './parts/raised-surface';
import { unavailableBackground } from './parts/unavailable-background';
import { useLargeText } from './parts/use-large-text';
import { useTappable } from './parts/use-tappable';
import type { IconName } from './icon';

export type ButtonVariant = 'main' | 'welcome' | 'second' | 'onBlack' | 'text' | 'compact';

export type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  busy?: boolean;
  completed?: boolean;
  busyLabel?: string;
  unavailableReason?: string;
  leadingIcon?: IconName;
  fullWidth?: boolean;
};

function heightFor(variant: ButtonVariant, theme: Theme): number {
  if (variant === 'text') return theme.size.floatingMapButton;
  if (variant === 'compact') return theme.size.touchMin;
  return theme.size.button;
}

function typeFor(variant: ButtonVariant): TypeName {
  if (variant === 'text') return 'body';
  if (variant === 'compact') return 'compactButton';
  return 'button';
}

function toneFor(variant: ButtonVariant, theme: Theme): ColorName {
  // Owner-approved primary CTA: existing white text tokens in both themes.
  if (variant === 'main' || variant === 'welcome') return theme.dark ? 'text' : 'onRed';
  if (variant === 'onBlack') return 'buttonOnBlackText';
  return 'text';
}

function horizontalPadFor(variant: ButtonVariant, theme: Theme): number {
  return variant === 'compact' ? theme.padding.chipHorizontal : theme.padding.buttonHorizontal;
}

function mainFillFor(pressed: boolean, theme: Theme): GradientValue {
  const solid = (color: string): GradientValue => ({ ...theme.gradient.buttonMain, colors: [color, color] });
  if (theme.dark) return solid(theme.color.red);
  return pressed ? solid(theme.color.buttonMainPressed) : theme.gradient.buttonMain;
}

function gradientFor(variant: ButtonVariant, pressed: boolean, theme: Theme) {
  if (variant === 'main' || variant === 'welcome') return mainFillFor(pressed, theme);
  if (variant === 'second' || variant === 'compact') {
    return pressed ? theme.gradient.buttonChosen : theme.gradient.buttonSecond;
  }
  return null;
}

function backgroundFor(variant: ButtonVariant, disabled: boolean, theme: Theme): string | undefined {
  if (disabled) return unavailableBackground(theme);
  if (variant === 'onBlack') return theme.color.buttonOnBlackBg;
  return undefined;
}

function shadowFor(variant: ButtonVariant, pressed: boolean, theme: Theme) {
  if (variant === 'welcome') return pressed ? theme.shadow.buttonMainPressed : theme.shadow.havenButton;
  if (variant === 'main') return pressed ? theme.shadow.buttonMainPressed : theme.shadow.buttonMain;
  if (variant === 'second' || variant === 'compact') return pressed ? null : theme.shadow.buttonSecond;
  if (variant === 'onBlack') return theme.shadow.buttonRoundOnBlack;
  return null;
}

function spokenLabelFor(label: string, busy?: boolean, busyLabel?: string): string {
  return busy && busyLabel ? busyLabel : label;
}

function lookFor(variant: ButtonVariant, disabled: boolean, pressed: boolean, busy: boolean | undefined, theme: Theme) {
  return {
    tone: disabled ? ('textQuiet' as ColorName) : toneFor(variant, theme),
    gradient: disabled ? null : gradientFor(variant, pressed && !busy, theme),
    background: backgroundFor(variant, disabled, theme),
    shadow: disabled ? null : shadowFor(variant, pressed, theme),
    height: heightFor(variant, theme),
    padding: horizontalPadFor(variant, theme),
    type: typeFor(variant),
  };
}

export function Button({
  label,
  onPress,
  variant = 'main',
  disabled,
  busy,
  completed,
  busyLabel,
  unavailableReason,
  leadingIcon,
  fullWidth = true,
}: ButtonProps) {
  const theme = useTheme();
  const large = useLargeText();
  const largeWelcome = large && variant === 'welcome';
  const spokenLabel = spokenLabelFor(label, busy, busyLabel);
  const { pressed, animatedStyle, focusStyle, pressableProps } = useTappable({ label: spokenLabel, disabled, busy, onPress });
  const look = lookFor(variant, Boolean(disabled), pressed, busy, theme);
  const reason = disabled ? unavailableReason : undefined;

  return (
    <View style={fullWidth ? styles.full : undefined}>
      <RaisedSurface
        radius={largeWelcome ? theme.radius.havenFrame : theme.radius.pill}
        backgroundColor={look.background}
        gradient={look.gradient}
        shadow={look.shadow}
        focusOutline={focusStyle}
        animated={animatedStyle}
        pressableStyle={[styles.pressable, { minHeight: look.height, paddingHorizontal: look.padding },
          large && { paddingVertical: theme.space.s8 }]}
        pressableProps={{ ...pressableProps, accessibilityLabel: spokenLabel, accessibilityHint: reason }}
      >
        <ButtonContent wrap={large} completed={completed} busy={busy} label={label} type={look.type} tone={look.tone} leadingIcon={leadingIcon} />
      </RaisedSurface>
      {reason ? <AppText type="label" tone="textQuiet" align="center">{reason}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  full: { width: '100%' },
  pressable: { alignItems: 'center', justifyContent: 'center' },
});
