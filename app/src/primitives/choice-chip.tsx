import { StyleSheet, Text } from 'react-native';

import { useTheme, type ColorName, type Theme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Icon } from './icon';
import { RaisedSurface } from './parts/raised-surface';
import { unavailableBackground } from './parts/unavailable-background';
import { useTappable } from './parts/use-tappable';
import { SmallText } from './small-text';

export type ChoiceChipRole = 'radio' | 'tab' | 'button';

export type ChoiceChipProps = {
  label: string;
  spokenLabel?: string;
  count?: string;
  emoji?: string;
  removable?: boolean;
  selected?: boolean;
  disabled?: boolean;
  role?: ChoiceChipRole;
  onPress?: () => void;
};

type ChipLook = {
  background?: string;
  gradient: Theme['gradient']['buttonChosen'] | null;
  shadow: Theme['shadow']['buttonChosen'] | null;
  tone: ColorName;
};

function lookFor(disabled: boolean, chosen: boolean, theme: Theme): ChipLook {
  if (disabled) {
    return { background: unavailableBackground(theme), gradient: null, shadow: null, tone: 'textQuiet' };
  }
  if (chosen) {
    return { gradient: theme.gradient.buttonChosen, shadow: theme.shadow.buttonChosen, tone: 'text' };
  }
  return { gradient: theme.gradient.buttonSecond, shadow: theme.shadow.buttonSecond, tone: 'text' };
}

function selectionFor(role: ChoiceChipRole, selected?: boolean) {
  if (role === 'button') return { selected: undefined, checked: undefined };
  if (role === 'tab') return { selected, checked: undefined };
  return { selected: undefined, checked: selected };
}

function chosenFor(selected: boolean | undefined, pressed: boolean, disabled: boolean | undefined, removable?: boolean): boolean {
  if (removable || disabled) return false;
  return Boolean(selected) || pressed;
}

function spacingFor(emoji: string | undefined, removable: boolean | undefined, theme: Theme) {
  if (removable) {
    return {
      paddingLeft: theme.padding.chipEmojiLeft,
      paddingRight: theme.gap.groupTight,
      gap: theme.gap.rowAccessory,
    };
  }
  if (emoji) {
    return {
      paddingLeft: theme.padding.chipEmojiLeft,
      paddingRight: theme.padding.chipEmojiRight,
      gap: theme.gap.chipEmoji,
    };
  }
  return {
    paddingLeft: theme.padding.chipHorizontal,
    paddingRight: theme.padding.chipHorizontal,
    gap: undefined,
  };
}

function labelFor(spokenLabel: string | undefined, label: string, count?: string): string {
  return spokenLabel ?? (count ? `${label}, ${count}` : label);
}

export function ChoiceChip({
  label,
  spokenLabel,
  count,
  emoji,
  removable,
  selected,
  disabled,
  role = 'radio',
  onPress,
}: ChoiceChipProps) {
  const theme = useTheme();
  const effectiveRole: ChoiceChipRole = removable ? 'button' : role;
  const { pressed, animatedStyle, focusStyle, pressableProps } = useTappable({
    label: labelFor(spokenLabel, label, count),
    role: effectiveRole,
    disabled,
    ...selectionFor(effectiveRole, selected),
    onPress,
  });
  const chosen = chosenFor(selected, pressed, disabled, removable);
  const look = lookFor(Boolean(disabled), chosen, theme);
  const spacing = spacingFor(emoji, removable, theme);
  const countTone: ColorName = disabled ? 'textQuiet' : 'chipCount';

  return (
    <RaisedSurface
      radius={theme.radius.pill}
      backgroundColor={look.background}
      gradient={look.gradient}
      shadow={look.shadow}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={[
        styles.pressable,
        {
          minHeight: theme.size.chip,
          paddingLeft: spacing.paddingLeft,
          paddingRight: spacing.paddingRight,
          gap: spacing.gap,
        },
      ]}
      pressableProps={pressableProps}
    >
      {!removable && emoji ? <Text accessible={false} style={{ fontSize: theme.size.emojiChip }}>{emoji}</Text> : null}
      <AppText type="chip" tone={look.tone}>{label}</AppText>
      {!removable && count ? <SmallText size="label" tone={countTone} raised>{count}</SmallText> : null}
      {removable ? <Icon name="close" size="iconChevron" tone="textQuiet" /> : null}
    </RaisedSurface>
  );
}

const styles = StyleSheet.create({
  pressable: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
});
