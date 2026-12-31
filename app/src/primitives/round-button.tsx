import { StyleSheet } from 'react-native';

import { useTheme, type ColorName, type Theme } from '@/theme/use-theme';

import { Icon, type IconName } from './icon';
import { RaisedSurface } from './parts/raised-surface';
import { unavailableBackground } from './parts/unavailable-background';
import { useTappable } from './parts/use-tappable';

export type RoundButtonVariant = 'light' | 'onBlack' | 'onPhoto';
export type RoundButtonSize = 'roundButton' | 'verseActionButton';

export type RoundButtonProps = {
  label: string;
  icon: IconName;
  onPress?: () => void;
  variant?: RoundButtonVariant;
  size?: RoundButtonSize;
  selected?: boolean;
  disabled?: boolean;
};

type Look = {
  backgroundColor?: string;
  gradient: Theme['gradient']['buttonSecond'] | null;
  shadow: Theme['shadow']['buttonSecond'] | null;
  tone: ColorName;
};

function lookFor(variant: RoundButtonVariant, disabled: boolean, theme: Theme): Look {
  if (disabled) {
    return { backgroundColor: unavailableBackground(theme), gradient: null, shadow: null, tone: 'textQuiet' };
  }
  if (variant === 'onBlack') {
    return { gradient: theme.gradient.buttonRoundOnBlack, shadow: theme.shadow.buttonRoundOnBlack, tone: 'onPhoto' };
  }
  if (variant === 'onPhoto') {
    return { gradient: theme.gradient.buttonSecond, shadow: theme.shadow.buttonSecond, tone: 'text' };
  }
  return { gradient: theme.gradient.buttonSecond, shadow: theme.shadow.buttonSecond, tone: 'text' };
}

function iconSizeFor(size: RoundButtonSize): 'icon' | 'iconVerseAction' {
  return size === 'verseActionButton' ? 'iconVerseAction' : 'icon';
}

export function RoundButton({
  label,
  icon,
  onPress,
  variant = 'light',
  size = 'roundButton',
  selected,
  disabled,
}: RoundButtonProps) {
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label,
    disabled,
    selected,
    scale: 'round',
    onPress,
  });
  const look = lookFor(variant, Boolean(disabled), theme);
  const dimension = theme.size[size];

  return (
    <RaisedSurface
      side={dimension}
      radius={theme.radius.circle}
      backgroundColor={look.backgroundColor}
      gradient={look.gradient}
      shadow={look.shadow}
      focusOutline={focusStyle}
      animated={animatedStyle}
      pressableStyle={[styles.button, { width: dimension, height: dimension }]}
      pressableProps={pressableProps}
    >
      <Icon name={icon} size={iconSizeFor(size)} tone={look.tone} />
    </RaisedSurface>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
