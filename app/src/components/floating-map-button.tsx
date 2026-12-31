import { AppText } from '@/primitives/app-text';
import { Icon } from '@/primitives/icon';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';
import { useTheme } from '@/theme/use-theme';

export type FloatingMapButtonProps = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
};

export function FloatingMapButton({ label, onPress, disabled }: FloatingMapButtonProps) {
  const theme = useTheme();
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label,
    disabled,
    onPress,
  });

  return (
    <Stack direction="row" justify="center">
      <RaisedSurface
        radius={theme.radius.pill}
        backgroundColor={theme.color.floatingActionBg}
        shadow={theme.shadow.floatingButton}
        focusOutline={focusStyle}
        animated={animatedStyle}
        pressableStyle={{
          minHeight: theme.size.floatingMapButton,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.gap.buttonIcon,
          paddingHorizontal: theme.padding.buttonHorizontal,
        }}
        pressableProps={pressableProps}
      >
        <Icon name="map" size="icon" tone="floatingActionText" />
        <AppText type="compactButton" tone="floatingActionText">{label}</AppText>
      </RaisedSurface>
    </Stack>
  );
}
