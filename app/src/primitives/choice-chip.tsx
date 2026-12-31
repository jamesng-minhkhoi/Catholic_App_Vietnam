import { StyleSheet, Text } from 'react-native';

import { useTheme, type ColorName, type Theme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { RaisedSurface } from './parts/raised-surface';
import { unavailableBackground } from './parts/unavailable-background';
import { useTappable } from './parts/use-tappable';
import { SmallText } from './small-text';

export type ChoiceChipRole = 'radio' | 'tab';

export type ChoiceChipProps = {
  label: string;
  spokenLabel?: string;
  count?: string;
  emoji?: string;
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
  if (role === 'tab') return { selected, checked: undefined };
  return { selected: undefined, checked: selected };
}

function chosenFor(selected: boolean | undefined, pressed: boolean, disabled: boolean | undefined): boolean {
  return !disabled && (Boolean(selected) || pressed);
}

function spacingFor(emoji: string | undefined, theme: Theme) {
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
  selected,
  disabled,
  role = 'radio',
  onPress,
}: ChoiceChipProps) {
  const theme = useTheme();
  const { pressed, animatedStyle, focusStyle, pressableProps } = useTappable({
    label: labelFor(spokenLabel, label, count),
    role,
    disabled,
    ...selectionFor(role, selected),
    onPress,
  });
  const chosen = chosenFor(selected, pressed, disabled);
  const look = lookFor(Boolean(disabled), chosen, theme);
  const spacing = spacingFor(emoji, theme);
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
      {emoji ? <Text accessible={false} style={{ fontSize: theme.size.emojiChip }}>{emoji}</Text> : null}
      <AppText type="chip" tone={look.tone}>{label}</AppText>
      {count ? <SmallText size="label" tone={countTone} raised>{count}</SmallText> : null}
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
